import { createMeter } from './hustle-meter.js';
import { createMarks, STEP, TAIL } from './hustle-lay.js';
import { createRaces, ROUTES, face } from './hustle-race.js';
import { createJobs } from './hustle-jobs.js';
import { createBirds } from './hustle-birds.js';
import { LINES } from './hustle-lines.js';
import { ON } from './hustle-times.js';

const { max, hypot, floor, round } = Math, foot = m => round(m * 3.281).toLocaleString('en-US') + ' ft';
const CSS = `
.hs-combo{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:9px;width:min(226px,100%);box-sizing:border-box;padding:7px 11px 8px;border-radius:8px;background:rgba(23,18,15,.84);color:#fff;transform:rotate(-2deg);font-family:"G Hub",sans-serif}
.hs-combo[hidden],html:is(.slammed,.menu,.bars,.titled,.exploring,.choosing) .hs-combo{display:none}
@media (orientation:landscape){.hs-combo{position:absolute;right:var(--sr);top:calc(var(--st) + 124px);width:216px;transform-origin:right}.hs-combo.paid{display:none}}
.hs-combo b{font:400 46px/.86 "G Hub",sans-serif;color:var(--orange,#ff7a1f);-webkit-text-stroke:1.5px #17120f;paint-order:stroke fill;min-width:52px;text-align:center;transform-origin:right}
.hs-combo p{margin:0;display:grid;min-width:0}
.hs-combo strong{font:400 25px/1 "G Hub",sans-serif;letter-spacing:.02em}
.hs-combo small{font:400 18px/1.1 "G Hub",sans-serif;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hs-combo i{grid-column:1/-1;height:7px;margin-top:4px;border:1.5px solid #fff;border-radius:3px;background:#17120f;overflow:hidden}
.hs-combo u{display:block;height:100%;background:var(--orange,#ff7a1f);transform-origin:left}
.hs-combo.kick b{animation:hs-kick .26s ease-out}
.hs-combo.paid strong{color:#7df29c}.hs-combo.paid i,.hs-combo.lost i{visibility:hidden}
.hs-combo.lost{animation:hs-drop .85s ease-in forwards}.hs-combo.lost b,.hs-combo.lost strong{color:#ff6b57;text-decoration:line-through}
@keyframes hs-kick{0%{transform:scale(1.28) rotate(-7deg)}100%{transform:none}}
@keyframes hs-drop{0%{transform:rotate(-2deg)}20%{transform:rotate(5deg)}100%{transform:translateY(70px) rotate(14deg);opacity:0}}
#hs-count{position:fixed;left:50%;top:40%;z-index:40;transform:translate(-50%,-50%);font:400 min(34vh,150px)/1 "G Hub",sans-serif;color:#fff;-webkit-text-stroke:5px #17120f;paint-order:stroke fill;pointer-events:none}
@media (orientation:landscape){#hs-count{top:56%}}
#hs-count.go{color:var(--leaf,#f3b62c)}#hs-count.on{animation:hs-count .7s cubic-bezier(.2,1.2,.4,1)}#hs-count[hidden]{display:none}
@keyframes hs-count{0%{transform:translate(-50%,-50%) scale(1.9);opacity:0}35%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-50%)}}
@media (prefers-reduced-motion:reduce){.hs-combo.kick b,.hs-combo.lost,#hs-count.on{animation:none}}
`;
const DAILY = [
  ['nearmiss', [12, 20, 30], n => `Scare ${n} drivers`, 'Pass close without touching'], ['driftm', [180, 300, 450], n => `Drift ${foot(n)}`, 'Handbrake, then prayer'], ['red', [4, 8, 12], n => `Run ${n} red lights`, 'Yellow does not count'],
  ['smash', [15, 25, 40], n => `Flatten ${n} street things`, 'Cones, bins, dreams'], ['job', [2, 3, 4], n => `Finish ${n} side jobs`, 'Soup, rides or repos'], ['bird', [2, 3], n => `Find ${n} flamingos`, 'Check the grass'], ['race', [1, 2, 3], n => `Finish ${n} race${n > 1 ? 's' : ''}`, 'Any place, any route'],
  ['banked', [120, 200, 300], n => `Bank $${n} from the meter`, 'Drive like a local'], ['ramp', [1, 2], n => `Land ${n} stunt jump${n > 1 ? 's' : ''}`, 'Wooden ramps, wheels down'], ['wrongm', [300, 600], n => `Go ${foot(n)} the wrong way`, 'Confidently'], ['goodjob', [1, 2], n => `Finish ${n} job${n > 1 ? 's' : ''} at gold`, 'Slow is smooth. Ugh.'],
];
const PRIZES = [
  { id: 'horn-foghorn', kind: 'horn', title: 'Harbor foghorn', how: 'Bank 3,000 meter points at once', test: s => (s.best.combo || 0) >= 3000 }, { id: 'paint-flamingo', kind: 'paint', title: 'Flamingo pink paint', how: 'Find 5 flamingos', test: s => s.birds >= 5 },
  { id: 'horn-squawk', kind: 'horn', title: 'Squawk horn', how: 'Find 15 flamingos', test: s => s.birds >= 15 }, { id: 'hat-flamingo', kind: 'hat', title: 'Flamingo hat', how: 'Find 30 flamingos', test: s => s.birds >= 30 }, { id: 'car-icecream', kind: 'car', car: 'icecream', title: 'Frosty Lies', how: 'Find 45 flamingos', test: s => s.birds >= 45 }, { id: 'topper-flamingo', kind: 'topper', title: 'Giant roof flamingo', how: 'Find all 60 flamingos', test: s => s.birds >= 60 },
  { id: 'part-tires', kind: 'part', title: 'Almost-legal tires', how: 'Win 2 races', test: s => s.gold >= 2 }, { id: 'part-boost', kind: 'part', title: 'Bigger nitro bottle', how: 'Win 5 races', test: s => s.gold >= 5 }, { id: 'paint-checker', kind: 'paint', title: 'Checkered flag paint', how: 'Win every race', test: s => s.gold >= ROUTES.length },
  { id: 'car-taxi', kind: 'car', car: 'taxi', title: 'Flat Fare', how: 'Drive 6 fares', test: s => (s.jobs.fare || 0) >= 6 }, { id: 'car-tow', kind: 'car', car: 'tow', title: 'Snow Emergency', how: 'Repossess 5 cars', test: s => (s.jobs.repo || 0) >= 5 }, { id: 'hat-chef', kind: 'hat', title: 'Soup hat', how: 'Deliver 5 soup runs', test: s => (s.jobs.food || 0) >= 5 }, { id: 'part-springs', kind: 'part', title: 'Trampoline springs', how: 'Land 6 stunt jumps', test: s => s.jumps >= 6 },
];
const BOARD = [['combo', 'Biggest banked combo', v => v.toLocaleString('en-US') + ' pts'], ['jump', 'Longest jump', foot], ['drift', 'Longest drift', foot], ['pay', 'Best single job', v => '$' + v]];

export function create(G) {
  const save = G.keep('hustle', { best: {}, sum: {}, day: '', list: [], streak: 0, prizes: {}, told: false }), ui = () => G.mods.ui;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  G.courseLength = {}; for (const id in LINES) { const l = LINES[id]; let n = 0; for (let i = 4; i < l.length; i += 4) n += hypot(l[i] - l[i - 4], l[i + 1] - l[i - 3]); G.courseLength[id] = max(200, n - (8 + TAIL) * STEP); }
  const board = { sum: k => save.sum[k] || 0, best: k => save.best[k] || 0 };
  function record(k, v) { if (v > (save.best[k] || 0)) { const had = save.best[k]; save.best[k] = v; G.dirty(); if (had && BOARD.some(b => b[0] === k) && v > had * 1.05) { const b = BOARD.find(q => q[0] === k); G.emit('best', { id: k, value: v }); G.after(1.2, () => ui()?.toast?.(`${b[1]}: ${b[2](v)}`, { icon: 'trophy', tone: 'good', soft: true })); } } if (k === 'combo') prizes.check(); }
  function count(k, n = 1) {
    save.sum[k] = (save.sum[k] || 0) + n; G.dirty(); today(); if (ON.dares) for (const d of save.list) { if (d.k !== k || d.done) continue; d.n += n; if (d.n >= d.goal) { d.done = true; const pay = d.pay; G.after(.8, () => { G.pay(pay, 'Daily dare'); G.mods.sound?.play?.('pass', { vol: .6 }); ui()?.toast?.(`Dare done: ${label(d)}. $${pay}`, { icon: 'check', tone: 'good', ms: 3600 }); all(); }); } }
  }
  const label = d => DAILY.find(q => q[0] === d.k)[2](d.goal), stamp = (o = 0) => { const d = new Date(Date.now() - o * 864e5); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate() + ''; };
  function all() { if (save.list.every(d => d.done) && !save.whole) { save.whole = true; save.streak = save.last === stamp(1) ? save.streak + 1 : 1; save.last = stamp(); const pay = 200 + 50 * Math.min(6, save.streak - 1); G.pay(pay, 'All three dares'); G.emit('daily', { streak: save.streak, pay }); ui()?.banner?.('Three for three', save.streak > 1 ? `${save.streak} days running. Seek help.` : 'Come back tomorrow for worse ideas.', { medal: 'gold', stats: [['Bonus', '$' + pay], ['Streak', String(save.streak)]] }); } badge(); }
  function today() {
    const d = stamp(); if (save.day === d) return; save.day = d; save.whole = false; let s = (+d * 48271) % 2147483647; const next = () => (s = s * 16807 % 2147483647) / 2147483647, left = [...DAILY]; save.list = [];
    for (let i = 0; i < 3; i++) { const q = left.splice(floor(next() * left.length), 1)[0], lv = floor(next() * q[1].length); save.list.push({ k: q[0], n: 0, goal: q[1][lv], pay: 60 + 40 * lv, done: false }); } G.dirty(); badge();
  }
  function badge() { ui()?.phone?.badge?.('hustle', !ON.dares ? 0 : save.list.filter(d => !d.done).length); }

  const prizes = {
    list: PRIZES, has: id => !!save.prizes[id],
    check() { const s = { best: save.best, birds: birds?.total() || 0, gold: races?.gold() || 0, jobs: jobs?.save.done || {}, jumps: Object.keys(jobs?.save.jumps || {}).length }; let wait = 2.4; for (const p of PRIZES) if (!save.prizes[p.id] && p.test(s)) { save.prizes[p.id] = 1; G.dirty(); G.emit('unlock', { id: p.id, by: 'hustle', kind: p.kind, car: p.car, title: p.title }); G.after(wait, () => { ui()?.toast?.(`Unlocked: ${p.title}. It's at the garage.`, { icon: 'garage', tone: 'good', ms: 4200 }); G.mods.sound?.play?.('buy'); }); wait += 1.6; } },
  };
  let races = null, jobs = null, birds = null;
  const marks = createMarks(G), shared = { marks, count, record, prizes, board }, meter = createMeter(G, shared); shared.meter = meter;
  races = createRaces(G, shared); jobs = createJobs(G, shared); birds = createBirds(G, shared);

  function apps() {
    const P = ui()?.phone; if (!P?.app) return; const U = ui(), head = (into, text) => U.make('h3', '', text, into);
    P.app('races', { name: 'Races', icon: 'flag', colour: '#d98a00', order: 2.2, instead: () => races.now ? quitAsk('race') : races.menu() });
    P.app('hustle', { name: 'Side hustle', icon: 'cash', colour: '#e3541b', order: 2.4, open(b) {
      today(); if (jobs.now || races.now) P.row(b, { title: jobs.now ? jobs.kinds[jobs.now.kind].name : races.now.R.name, sub: 'You are in the middle of this', word: 'Quit it', act: () => { P.close(); jobs.now ? jobs.quit() : races.stop(); } });
      if (ON.dares) head(b, `Today's dares${save.streak > 1 ? `, ${save.streak} day streak` : ''}`); if (ON.dares) for (const d of save.list) P.row(b, { title: label(d), sub: DAILY.find(q => q[0] === d.k)[3], side: d.done ? `$${d.pay} paid` : d.k === 'driftm' || d.k === 'wrongm' ? `${floor(d.n / d.goal * 100)}%` : `${Math.min(d.goal, round(d.n))}/${d.goal}` });
      if (!jobs.now && !races.now) { head(b, 'Dirty work'); for (const k in jobs.kinds) P.row(b, { title: jobs.kinds[k].name, sub: jobs.kinds[k].sub, word: 'Start', act: () => { P.close(); if (G.busy) U.toast('Finish what you started first.', { icon: 'jobs' }); else jobs.start(k); } }); }
      head(b, 'Own best'); for (const [k, name, show] of BOARD) P.row(b, { title: name, side: save.best[k] ? show(save.best[k]) : 'Nothing yet' });
      head(b, 'Prizes'); for (const p of PRIZES) P.row(b, { title: p.title, sub: p.how, side: save.prizes[p.id] ? 'Got it' : '' });
    } });
    P.app('birds', { name: 'Flamingos', icon: 'flamingo', colour: '#ff5fa2', order: 2.6, open: birds.app });
    P.stat?.(() => [['Races won', board.sum('win')], ['Side jobs', board.sum('job')], ['Flamingos', `${birds.total()} of ${birds.list.length}`], ['Red lights run', board.sum('red')], ['Near misses', board.sum('nearmiss')]]); today(); badge();
  }
  async function quitAsk(what) { const i = await ui().ask('Give up?', [{ label: 'Keep going', icon: 'flag' }, { label: 'Quit', sub: 'Nobody will know. Except everybody.', icon: 'close' }], { close: false }); if (i === 1) what === 'race' ? races.stop() : jobs.quit(); }
  async function quickRace() {
    const U = ui(), i = await U.ask('Quick race', ROUTES.map(r => { const b = races.best(r.id); return { label: r.name, sub: `${r.where}. ${b.time ? 'Best ' + face(b.time) : (G.courseLength[r.id] / 1609).toFixed(1) + ' miles'}`, icon: b.medal === 'gold' ? 'trophy' : 'flag' }; }), { close: 'Back', sub: 'Three rivals. No story. No cops.' }); if (i < 0) return false;
    if (!G.claim('race')) return false; await U.menus.start(!!U.cfg.started, true); G.release('race'); return races.start(ROUTES[i].id, 'race', { quick: true });
  }
  G.on('ready', apps); G.on('play', () => { today(); prizes.check(); if (!save.told) { save.told = true; const tell = () => { if (G.mods.story?.current) { G.after(25, tell); return; } ui()?.phone?.ping?.('dot', 'Somebody stole 60 flamingos off my lawn. Find them, sweetheart. I pay per bird.'); }; G.after(40, tell); } });
  G.every(60, today);
  return {
    meter, races, jobs, birds, prizes, board, daily: { get list() { today(); return save.list.map(d => ({ ...d, label: label(d) })); }, get streak() { return save.streak; } }, routes: ROUTES,
    race: (id, mode, o) => id ? races.start(id, mode, o) : races.menu(), job: (kind, spot) => jobs.start(kind, spot), quick: quickRace, stop() { races.stop(); jobs.quit(); }, titles: () => [['Quick race', 'Eleven streets, three idiots', quickRace]],
    update(dt) { marks.update(dt); meter.update(dt); races.update(dt); jobs.update(dt); birds.update(dt); },
  };
}

import { STOPS, RAMPS } from './hustle-spots.js';

const { min, max, hypot, abs, round, floor, random, sin, cos } = Math, pick = l => l[floor(random() * l.length)];
const FOOD = ['clam chowder, extra hot', 'a lobster roll the size of a leg', 'forty wings and no napkins', 'a roast beef, three-way', 'one iced coffee. It is nine degrees.', 'eleven cannoli, for "a party"', 'steak tips and a side of steak tips', 'a tray of baked ziti, uncovered', 'a cheese slice folded in anger', 'soup. Just loose soup.'];
const THANKS = { good: ['Still hot! You\'re a saint. A loud one.', 'You ran three lights for me? I\'m blushing.', 'Here, buy yourself a muffler.'], ok: ['It\'s... mostly in the bag.', 'I ordered it with a lid, but alright.', 'Did you take the scenic pothole?'], bad: ['This is a wet bag, kid.', 'I\'m gonna eat this, but I\'m gonna be mad.', 'One star. For the bag.'] };
const FARES = [
  { id: 'late', name: 'Gary, very late', look: 'clerk', voice: 'gary', want: 'speed', open: 'Logan! Well, near it. My flight left an hour ago, so step on it!', good: ['YES! That\'s how my father drove! Before!', 'Red\'s just a suggestion, right?', 'I can see my gate from here!'], bad: ['Is this a car or a waiting room?', 'I could\'ve crawled there. In a suit.', 'You stop for squirrels, too?'], end: ['Made it! My plane\'s in Denver, but still!', 'Five stars. I\'m never doing that again.'] },
  { id: 'cake', name: 'Maureen and a cake', look: 'dot', voice: 'cakelady', want: 'smooth', open: 'That\'s a three-tier cake, sweetheart. If it leans, you lean.', good: ['See? Like a hearse. Lovely.', 'You\'re a gentle little thief.', 'The bride\'s gonna cry. Good crying.'], bad: ['The GROOM just fell off, kid!', 'There\'s buttercream in my purse!', 'I will haunt you. I\'m not even dead.'], end: ['Not a crumb. Here, for your trouble.', 'It\'s a bold new shape. Thank you.'] },
  { id: 'star', name: 'Kayleigh, live right now', look: 'student', voice: 'kayleigh', want: 'tricks', open: 'Hiiii guys, we\'re in some rando\'s car. Do something insane, okay?', good: ['OH my god. Chat is LOSING it.', 'Do that again but closer to the bus!', 'Nine viewers! NINE!'], bad: ['So boring. My chat\'s doing taxes.', 'Can you, like, hit something?', 'I\'m gonna say you\'re my dad.'], end: ['You\'re so real for that. Bye!', 'We hit eleven viewers. I\'m famous.'] },
  { id: 'sox', name: 'Two guys, one ticket', look: 'local', voice: 'soxfan', want: 'speed', open: 'First pitch is in like a minute! Go go go! Not that way! Any way!', good: ['THAT\'S driving! Now THAT\'S a driver!', 'Take the sidewalk! Nah, you won\'t. ...Oh my God, they\'re doing it!', 'My wife\'s in labor! Anyway, faster!'], bad: ['My grandmother\'s faster and she\'s parked.', 'It\'s the ninth already. In JUNE.', 'Buddy. Buddy. The gas.'], end: ['Made the anthem! Kinda!', 'We lost by nine, but what a ride.'] },
  { id: 'prof', name: 'A man about to propose', look: 'prof', voice: 'hinges', want: 'smooth', open: 'I\'m proposing in ten minutes and I get carsick. So please. Gently.', good: ['This is nice. If she says no, will you just drive me around?', 'Do I open with the ring, or with the apology?', 'Okay. I\'ve relaxed one shoulder.'], bad: ['I dropped the ring! I got it. I got it. That\'s a mint.', 'I\'m going to be sick on the good shoes.', 'I had a speech! It was four pages! I\'ve lost page two!'], end: ['There she is. Oh God. She looks great. Keep the change.', 'I look like I lost a fight. ...She might like that. Thank you.'] },
];
const CARS = [['suv', 0x1f5a3a, 'Dr. Pratt\'s unpaid SUV'], ['sedan', 0x8d1f24, 'Leased by a podcast'], ['taxi', 0xf2c21b, 'A cab with nine tickets'], ['pickup', 0x2b4a7a, 'Truck, never hauled a thing'], ['hatch', 0xe06a1b, 'Hatchback, three owners, all mad'], ['icecream', 0xf3a6c0, 'Ice cream truck, still singing']];
const MEDAL = q => q >= .8 ? 'gold' : q >= .5 ? 'silver' : q > 0 ? 'bronze' : '';
export const KINDS = {
  food: { name: 'Hot Soup', icon: 'food', colour: '#e3541b', sub: 'Three drops. Don\'t spill it.', word: 'Grab the order' },
  fare: { name: 'Masshaul', icon: 'person', colour: '#8b4fa3', sub: 'Rides for awful people.', word: 'Pick up the fare' },
  repo: { name: 'Repo Depot', icon: 'wrench', colour: '#2c79c9', sub: 'Steal it back. Legally-ish.', word: 'Take the paperwork' },
};
const Quit = Symbol('quit');

export function createJobs(G, { marks, count, record, prizes, meter }) {
  const raise = () => max(1, (G.mods.story?.floorPay?.() || 0) / 2500);
  const save = G.keep('sidejobs', { done: { food: 0, fare: 0, repo: 0 }, best: {}, stars: 0, rides: 0, jumps: {} }), ui = () => G.mods.ui, sound = (n, o) => G.mods.sound?.play?.(n, o);
  const stops = STOPS.map(([k, x, z, yaw, street, cross, w, side], i) => ({ i, k, x, z, yaw, street, cross, w, side })), ramps = RAMPS.map(([k, x, z, yaw, street], i) => ({ i, k, x, z, yaw, street, body: null }));
  let job = null, offers = {}, offered = null, look = 0, waits = [], used = [];
  const kerb = s => { const off = 3.3, a = s.yaw; return { k: s.k, x: s.x + cos(a) * off * s.side, z: s.z + sin(a) * off * s.side }; };
  const until = (test, limit = 0) => new Promise((ok, no) => waits.push({ test, ok, no, left: limit || Infinity }));
  const far = (lo, hi, from = null) => { let list = stops.filter(s => !used.includes(s.i)).map(s => { const p = G.here(s), q = from ? G.here(from) : G.me; return { s, d: hypot(p.x - q.x, p.z - q.z) }; }); const good = list.filter(o => o.d > lo && o.d < hi); const o = good.length ? pick(good) : list.sort((a, b) => abs(a.d - lo) - abs(b.d - lo))[0]; if (!o) return stops[0]; used.push(o.s.i); if (used.length > 40) used.splice(0, 20); return o.s; };
  const own = x => { job?.own.push(x); return x; };
  const act = (look, spot, o = {}) => { try { return own(G.mods.cast?.spawn?.(look, { spot, solid: false, ...o })); } catch (e) { console.error(e); return null; } };
  function target(spot, label, colour) { drop(); job.ring = marks.ring(spot, { r: 5.5, colour }); ui()?.map?.mark?.('hustle', { spot, icon: KINDS[job.kind].icon, colour, label, big: true }); ui()?.map?.route?.(spot); job.goal = spot; }
  function drop() { job?.ring?.free(); if (job) job.ring = job.goal = null; ui()?.map?.mark?.('hustle', null); ui()?.map?.route?.(null); }
  const there = (r = 8, v = 4) => () => job.goal && G.dist(job.goal) < r && abs(G.me.speed) < v;
  function clean() { const j = job; if (!j) return; drop(); for (const x of j.own) try { x?.free?.(); } catch {} const U = ui(); U?.timer?.(null); U?.objective?.(null); for (const m of ['soup', 'mood', 'wreckage']) U?.meter?.(m, null); U?.prompt?.('hustle', null); G.mods.sound?.music?.(null); waits = []; }

  async function begin(kind, at = null) {
    if (job || !KINDS[kind] || !G.claim('job')) return false; const j = job = { kind, own: [], at, t: 0, clock: 0, hits: 0, q: 1, tricks: 0 }; ui()?.phone?.close?.(); unoffer(); ui()?.prompt?.('hustle-offer', null); G.emit('job', { kind, state: 'start' }); if (G.me.car && G.mods.motors?.damage > .35) { G.mods.motors.repair?.(); ui()?.toast?.('The boss sprang for duct tape.', { icon: 'wrench', ms: 2600, soft: true }); }
    let res = null, why = '';
    try { res = await RUN[kind](j); } catch (e) { if (e === Quit) why = j.why || 'quit'; else if (typeof e === 'string') why = e; else { console.error('side job', e); why = 'Something broke. Not you, for once.'; } }
    if (job !== j) return false; clean(); job = null; look = G.time + 2;
    if (!res) { G.release('job'); G.emit('job', { kind, state: 'fail', why }); if (why !== 'quit') { sound('fail'); ui()?.banner?.('Fired', why, { tone: 'fail', ms: 4200 }); } else ui()?.toast?.('You quit. Technically they fired you.', { icon: 'jobs', tone: 'bad' }); return false; }
    const pay = round(res.pay * raise() / 5) * 5, medal = MEDAL(res.q); save.done[kind]++; count('job', 1); count(kind, 1); if (res.q >= .8) count('goodjob', 1); const b = save.best[kind] || 0; if (pay > b) save.best[kind] = pay; G.dirty(); G.pay(pay, KINDS[kind].name); record('pay', pay); sound('pass'); G.release('job');
    const out = { kind, state: 'done', pay, medal, q: +res.q.toFixed(2), time: +j.t.toFixed(1) }; G.emit('job', out); prizes.check(); await ui()?.banner?.(res.title, res.sub, { medal, stats: [...res.stats, ['Pay', '$' + pay]], ms: 5200 });
    return out;
  }
  function quit(why = 'quit') { if (!job) return; job.why = why; const w = waits; waits = []; if (w.length) for (const o of w) o.no(Quit); else { const j = job; clean(); job = null; G.release('job'); G.emit('job', { kind: j.kind, state: 'fail', why }); } }

  const RUN = {
    async food(j) {
      const col = KINDS.food.colour; j.soup = 100; let tips = 0, drops = 3, last = j.at || G.me, base = 0; const dish = pick(FOOD);
      j.onHit = f => { const n = min(45, f * 3.2); j.soup = max(0, j.soup - n); sound('splash', { vol: .4 }); ui()?.toast?.(pick(['That was the soup.', 'Bag\'s leaking!', 'It\'s stew now.']), { icon: 'food', tone: 'bad', ms: 1500, soft: true }); };
      ui()?.toast?.(`Order up: ${dish}`, { icon: 'food', ms: 4200 }); G.mods.sound?.music?.('comedy');
      for (let n = 0; n < drops; n++) {
        const s = far(260, 620, n ? last : null), len = G.dist(s); last = s; target(s, 'Hungry person', col); act(pick(['student', 'banker', 'local', 'jogger', 'tourist']), kerb(s), { yaw: s.yaw + (s.side > 0 ? -1.57 : 1.57), play: 'wave' }); base += 25 + len * .07;
        ui()?.objective?.(`${s.street}`, { sub: `Drop ${n + 1} of ${drops}. Keep it level.` }); limit(j, len * 1.35 / 8.6 + 22); await until(there()); sound('coin'); const q = j.soup / 100, late = max(0, min(1, j.clock / 12)); tips += (12 + len * .04) * q * (.5 + late * .5); const mood = q > .75 ? 'good' : q > .35 ? 'ok' : 'bad';
        ui()?.toast?.(pick(THANKS[mood]), { icon: 'speech', tone: mood === 'bad' ? 'bad' : 'good', ms: 3200, soft: true }); j.own.at(-1)?.play?.(mood === 'bad' ? 'talk' : 'cheer'); if (n < drops - 1) j.soup = min(100, j.soup + 25);
      }
      const q = j.soup / 100; return { q, pay: base + tips * 1.6, title: 'Soup\'s on', sub: q > .8 ? 'Hot, whole, and only mildly illegal.' : q > .4 ? 'Some of it arrived in the bag.' : 'You delivered a smell.', stats: [['Soup left', round(j.soup) + '%'], ['Tips', '$' + round(tips * 1.6 * raise())]] };
    },
    async fare(j) {
      const col = KINDS.fare.colour, f = j.fare = j.who || pick(FARES.filter(o => o.id !== save.lastFare)); save.lastFare = f.id; const at = j.at || far(60, 320); j.mood = 65;
      const man = act(f.look, kerb(at), { yaw: at.yaw + (at.side > 0 ? -1.57 : 1.57), play: 'wave' }); target(at, f.name, col); ui()?.objective?.(f.name, { sub: `Waiting on ${at.street}` }); await until(() => G.me.car && there(9, 3)());
      ui()?.prompt?.('hustle', null); if (man?.to) await Promise.race([man.to(G.there(G.me.x, G.me.z), { speed: 3, stop: 1.6 }), G.wait(3)]); man?.free?.(); sound('door'); const to = far(520, 1150, at), len = G.dist(to); target(to, 'Drop-off', col); G.mods.sound?.music?.('chase');
      say(f, f.open); ui()?.objective?.(to.street, { sub: { speed: 'Wants speed', smooth: 'Wants it smooth', tricks: 'Wants tricks' }[f.want] }); limit(j, f.want === 'speed' ? len * 1.35 / 10 + 18 : len * 1.35 / 8 + 24); j.talk = G.time + 9;
      j.onHit = p => mood(p > 3 ? f.want === 'tricks' ? -4 : -min(30, p * 2.4) : 0); j.onTrick = t => mood(f.want === 'smooth' ? -4 : f.want === 'tricks' ? 9 : 3);
      j.tick = dt => { const v = abs(G.me.speed), g = abs((G.session?.car.yawRate || 0) * v); if (f.want === 'speed') mood((v > 16 ? 3.2 : v > 9 ? .8 : -1.5) * dt); else if (f.want === 'smooth') mood((g > 8 ? -6 : v > 24 ? -2 : 1.6) * dt); else mood(-1 * dt); if (j.mood <= 0) { j.why = f.id === 'cake' ? 'Maureen walked. With the cake.' : 'Your fare jumped out at a light.'; fail(j.why); } if (G.time > j.talk) { j.talk = G.time + 12 + random() * 5; say(f, pick(j.mood > 55 ? f.good : f.bad), true); } };
      await until(() => G.me.car && there(9, 3)()); const q = j.mood / 100, stars = max(1, min(5, round(1 + q * 4))); save.stars += stars; save.rides++; act(f.look, kerb(to), { play: q > .5 ? 'cheer' : 'talk' }); sound('door'); say(f, f.end[q > .5 ? 0 : 1]);
      return { q, pay: 45 + len * .1 + q * 110, title: '★'.repeat(stars) + '☆'.repeat(5 - stars), sub: `Reviewed by ${f.name}.`, stats: [['Mood', round(j.mood) + '%'], ['Average', (save.stars / save.rides).toFixed(1)]] };
    },
    async repo(j) {
      const col = KINDS.repo.colour, [kind, paint, title] = pick(CARS), at = far(180, 420), lot = far(420, 800, at), M = G.mods.motors; if (!M?.spawn) throw 'The tow lot is closed.'; await M.ready;
      const car = M.spawn(kind, { spot: at, yaw: at.yaw, paint, speed: 0 }); if (!car) throw 'Somebody else stole it first.'; car.keep = true; car.stop?.(); j.own.push({ free() { car.keep = false; if (!car.driven) car.free(); } }); target(at, 'The car', col); ui()?.objective?.(title, { sub: `Parked on ${at.street}. Take it.` }); limit(j, G.dist(at) * 1.4 / 9 + 50); j.car = car;
      await until(() => { if (car.wrecked) throw 'You wrecked the thing you were getting back.'; return car.driven; }); G.mods.sound?.music?.('chase'); sound('buy'); const len = G.dist(lot); target(lot, 'Repo Depot', col); ui()?.objective?.('Repo Depot', { sub: 'The owner noticed. Shake him.' }); limit(j, len * 1.4 / 8.5 + 35); M.repair?.();
      const spot = M.place?.(28, 60, false) || { spot: at, yaw: at.yaw }; const mad = M.spawn('goon', { spot: spot.spot, yaw: spot.yaw, speed: 6 }); if (mad) { mad.keep = true; mad.chase?.({ aggression: .35 + min(.4, save.done.repo * .05) }); j.own.push({ free() { mad.keep = false; mad.stop?.(); G.after(8, () => mad.gone || mad.free?.()); } }); }
      const yells = ['HEY! I got two payments left!', 'That\'s my emotional support vehicle!', 'I know where you... where do you live?!', 'My sandwich is in there!']; j.talk = G.time + 7; j.tick = () => { if (G.time > j.talk) { j.talk = G.time + 11; ui()?.toast?.('"' + pick(yells) + '"', { icon: 'speech', tone: 'bad', soft: true }); } }; j.gauge = true;
      await until(() => { if (M.wrecked) throw 'That car is a cube now. Depot does not want a cube.'; return G.me.car && there(9, 4)(); }); const q = max(.1, 1 - (M.damage || 0)); return { q, pay: 120 + len * .15 + q * 150, title: 'Repossessed', sub: q > .8 ? 'Not a scratch. Suspicious.' : 'It was like that when you got it.', stats: [['Condition', round(q * 100) + '%'], ['Time', floor(j.t / 60) + ':' + String(floor(j.t % 60)).padStart(2, '0')]] };
    },
  };
  function say(f, text, soft = false) { const secs = G.mods.sound?.speak?.(text, { who: f.voice }) || 0; ui()?.toast?.(`"${text}"`, { icon: 'speech', ms: max(4600, secs * 1000 + 400), soft }); }
  function mood(n) { if (job?.mood == null) return; job.mood = max(0, min(100, job.mood + n)); }
  function limit(j, s) { j.clock = s * [1.35, 1.1, .92][ui()?.difficulty ?? 1]; ui()?.timer?.(j.clock); j.timed = true; }
  function fail(why) { const w = waits; waits = []; for (const o of w) o.no(why); }
  G.on('crash', e => { if (job && e.force > 2.5) { job.hits++; job.onHit?.(e.force); } });
  G.on('trick', e => { if (job) { job.tricks++; job.onTrick?.(e); } });
  G.on('quit', () => quit('quit')); G.on('wreck', () => { if (job && job.kind !== 'repo') G.after(.8, () => fail(job?.kind === 'fare' ? 'Totaled. Your fare is calling a cab. And a lawyer.' : 'Totaled. The bag is part of the engine now.')); });

  function unoffer() { for (const k in offers) { offers[k].ring?.free(); ui()?.map?.mark?.('hustle:' + k, null); } offers = {}; }
  function board() {
    const U = ui(); if (!U || U.screen !== 'play' || G.busy) { if (offered) { offered = null; U?.prompt?.('hustle-offer', null); } return; }
    for (const k in KINDS) { const o = offers[k]; if (o && G.dist(o.spot) > 900) { o.ring?.free(); U.map?.mark?.('hustle:' + k, null); delete offers[k]; } if (!offers[k]) { const s = far(90, 480); offers[k] = { spot: s, ring: marks.ring(s, { r: 4.2, colour: KINDS[k].colour }) }; U.map?.mark?.('hustle:' + k, { spot: s, icon: KINDS[k].icon, colour: KINDS[k].colour, label: KINDS[k].name, sub: KINDS[k].sub }); } }
    let near = null; for (const k in offers) if (G.dist(offers[k].spot) < 6.5) near = k; if (near !== offered) { offered = near; U.prompt?.('hustle-offer', near ? { label: `${KINDS[near].name}: ${KINDS[near].word}`, key: 'KeyE', icon: KINDS[near].icon, run: () => begin(near, offers[near]?.spot) } : null); }
  }
  let hot = null, hotAt = -9;
  function jumps() {
    for (const r of ramps) { const d = G.dist(r), near = d < 300 && (G.busy !== 'race' || d < 90 && r.body) && G.mods.motors?.ramp; if (near && !r.body) r.body = G.mods.motors.ramp({ k: r.k, x: r.x, z: r.z }, r.yaw, 1.12); else if (!near && r.body && d > 340) { r.body.free(); r.body = null; } if (r.body && d < 6) { hot = r; hotAt = G.time; } }
  }
  G.on('jump', e => { if (!hot || G.time - hotAt > 4) return; const r = hot, m = round(e.metres), was = save.jumps[r.i] || 0; hot = null; if (m < 8) return; const medal = m >= 30 ? 'gold' : m >= 21 ? 'silver' : 'bronze', first = !was; if (m > was) { save.jumps[r.i] = m; G.dirty(); } const pay = first ? 120 + m * 4 : m > was ? 60 : 15; G.pay(pay, 'Stunt jump'); count('ramp', 1); sound('cheer', { vol: .6 }); ui()?.toast?.(`${first ? 'New jump' : m > was ? 'Longer' : 'Again'}: ${round(m * 3.281)} feet. $${pay}`, { icon: 'road', tone: 'good' }); G.emit('stunt', { id: r.i, metres: m, medal, first }); prizes.check(); });
  function update(dt) {
    if (G.time > look) { look = G.time + .35; if (!job) board(); jumps(); } const j = job; if (!j) return; j.t += dt;
    if (j.timed) { j.clock -= dt; if (j.clock <= 0) { fail(j.kind === 'food' ? 'Cold soup. That\'s a crime in this town.' : j.kind === 'fare' ? 'They got out and walked. It was faster.' : 'Depot closed. The guy went home.'); return; } }
    j.tick?.(dt); const U = ui(); if (j.soup != null) { const g = abs((G.session?.car.yawRate || 0) * G.me.speed); if (g > 7.5) j.soup = max(0, j.soup - (g - 7) * .9 * dt); U?.meter?.('soup', { label: 'Soup', text: round(j.soup) + '%', value: j.soup / 100, tone: j.soup > 60 ? 'gold' : 'red' }); } if (j.mood != null && j.tick) U?.meter?.('mood', { label: 'Mood', text: j.mood > 80 ? 'In love' : j.mood > 55 ? 'Fine' : j.mood > 30 ? 'Typing' : 'Livid', value: j.mood / 100, tone: j.mood > 55 ? 'green' : j.mood > 30 ? 'gold' : 'red' }); if (j.gauge) U?.meter?.('wreckage', { label: 'Condition', text: round((1 - (G.mods.motors?.damage || 0)) * 100) + '%', value: 1 - (G.mods.motors?.damage || 0), tone: 'blue' });
    for (const w of [...waits]) { let ok = false; try { ok = w.test(); } catch (e) { waits = waits.filter(o => o !== w); w.no(e); continue; } if (ok) { waits = waits.filter(o => o !== w); w.ok(ok); } }
  }
  return { start: begin, quit, update, stops, ramps, kerb, kinds: KINDS, fares: FARES, save, get now() { return job; }, get offers() { return offers; } };
}

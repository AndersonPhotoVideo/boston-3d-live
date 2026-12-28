import { createKit } from './chaos-kit.js';
import { ROAD } from './chaos-road.js';
import { STREET } from './chaos-street.js';
import { RARE } from './chaos-rare.js';
import { FOLKS } from './chaos-folk.js';
import { FOLKS2 } from './chaos-folk2.js';
import { AGAIN } from './chaos-again.js';

const { random, min, max, hypot, abs } = Math, OFF = {}, EVENTS = [...ROAD, ...STREET, ...RARE, ...FOLKS, ...FOLKS2, ...AGAIN].map(e => ({ ...e, ...OFF[e.id] })).filter(e => e.foot || e.car);

export function create(G) {
  const save = G.keep('chaos', { seen: {}, last: '', all: false, off: false, paid: {} }), K = createKit(G), byId = new Map(EVENTS.map(e => [e.id, e])), recent = [], odd = G.params.get('chaos');
  let wait = 70 + random() * 40, heat = 3, held = false, now = null, still = 0, spot = null, why = '', tries = 0, ms = 0, worst = 0;
  const ui = () => G.mods.ui, night = () => (G.host.tod?.night ?? 0) > .55, seen = () => EVENTS.filter(e => save.seen[e.id]).length;
  const idle = () => {
    if (held || save.off) return 'held'; if (G.busy) return 'busy ' + G.busy; if (ui()?.screen && ui().screen !== 'play') return 'screen'; if (ui()?.talking || ui()?.quiet) return 'talking'; if (!G.me.free || G.me.inside) return 'inside'; const l = G.mods.law; if (l && (l.level >= 2 || l.arrest > 0 || l.health < .35)) return 'law'; return '';
  };
  const met = new Map(); let since = 99, look = 1;
  const fits = e => !e.at && (G.me.car ? e.car : e.foot) && (!e.night || night()) && (!e.when || e.when(G));
  function close() { let best = null, least = 62; for (const e of EVENTS) { if (!e.at || G.time - met.get(e.id) < 600) continue; const d = G.dist(e.at); if (d < least) { least = d; best = e; } } return best; }

  function begin(e, asked) {
    const run = { id: e.id, title: e.title, asked }; K.begin(run); let step = null; try { step = e.start(K, run); } catch (err) { console.error('chaos ' + e.id, err); }
    if (!step) { K.end(true); return false; } met.set(e.id, G.time); since = 0; run.step = step; now = run; spot = G.there(G.me.x, G.me.z); recent.push(e.id); if (recent.length > 6) recent.shift(); save.last = e.id; tries = 0; G.emit('chaos', { id: e.id, title: e.title, rare: !!e.rare, on: true }); return true;
  }
  function finish(hard) {
    if (!now) return; const e = byId.get(now.id), fresh = !save.seen[e.id], t = now.t; now = null; K.end(hard); wait = 60 + random() * 60; if (hard && t < 5) return; save.seen[e.id] = (save.seen[e.id] || 0) + 1; G.dirty(); G.emit('chaos', { id: e.id, title: e.title, rare: !!e.rare, on: false });
    if (!fresh) return; const n = seen(), bonus = e.rare ? 100 : 15; G.after(1.6, () => { G.pay(bonus, 'Weird thing no. ' + n); ui()?.toast?.(`Weird thing ${n} of ${EVENTS.length}: ${e.title}`, { icon: e.icon, tone: 'good', ms: 3600, soft: true }); });
    if (n === EVENTS.length && !save.all) { save.all = true; G.after(5.5, () => { G.pay(1000, 'Seen everything'); ui()?.banner?.('SEEN EVERYTHING', 'Nothing in this city can surprise you now. Something will.', { stats: [['Weird things', n + ' of ' + EVENTS.length], ['Bonus', '$1,000']], medal: 'gold' }); }); }
  }
  function choose() {
    let list = EVENTS.filter(e => fits(e) && e.id !== recent.at(-1)); if (list.length > 3) list = list.filter(e => !recent.slice(-min(4, list.length - 2)).includes(e.id));
    const bag = list.map(e => ({ e, k: -Math.log(max(1e-9, random())) / (e.weight * (save.seen[e.id] ? 1 : 1.7)) })).sort((a, b) => a.k - b.k); for (const { e } of bag.slice(0, 3)) if (begin(e)) return true; return false;
  }
  G.on('ready', () => {
    const P = ui()?.phone; P?.app?.('chaos', { name: 'Weird', icon: 'question', colour: '#6a4bd1', order: 9, open(b) { P.row(b, { title: `Weird things seen: ${seen()} of ${EVENTS.length}`, sub: save.all ? 'Nothing left to fear' : 'See all of them for $1,000' }); for (const e of [...EVENTS].sort((p, q) => !!save.seen[q.id] - !!save.seen[p.id])) { const n = save.seen[e.id]; P.row(b, n ? { title: e.title, side: n > 1 ? n + ' times' : 'Seen', sub: e.rare ? 'Rare' : '' } : { title: '???', sub: e.rare ? 'Rare. ' + (e.night ? 'Something about night and fog.' : 'You will smell it first.') : e.where || (e.foot && e.car ? 'Anywhere' : 'On foot') }); } } }); P?.stat?.(() => [['Weird things seen', seen() + ' of ' + EVENTS.length]]);
  });
  G.on('busy', name => { if (name && now) finish(true); }); G.on('home', () => { wait = max(wait, 8); });
  const api = {
    list: EVENTS.map(e => ({ id: e.id, title: e.title, rare: !!e.rare, foot: !!e.foot, car: !!e.car, night: !!e.night, at: e.at || null, where: e.where || '' })), get current() { return now && { id: now.id, t: now.t, won: now.won || 0 }; }, get seen() { return { ...save.seen }; }, get held() { return held; }, get next() { return wait; }, get why() { return why; }, kit: K, get ms() { return ms; }, get worst() { const w = worst; worst = 0; return w; },
    now(id) { const e = id ? byId.get(id) : null; if (id && !e || G.busy) return false; if (now) finish(true); return e ? begin(e, true) : choose(); }, stop() { finish(true); K.sweep(true); }, hold(v = true) { held = !!v; if (held && now) finish(true); }, soon(s = 1) { wait = s; },
    update(dt) {
      const t0 = performance.now();
      if (now) { now.t += dt; let done = false; try { done = now.step(dt); } catch (e) { console.error('chaos ' + now.id, e); done = true; } if (now) { const h = G.here(spot), far = hypot(h.x - G.me.x, h.z - G.me.z), screen = ui()?.screen; if (G.me.inside || far > (G.me.car ? 420 : 170) || screen && !['play', 'phone', 'map', 'menu', 'pause'].includes(screen)) finish(true); else if (done || now.t > (now.max || 70)) finish(false); } }
      else { why = idle(); if (why) { if (wait < 12) wait = 12; } else { if ((heat -= dt) < 0) heat = K.warm() ? .6 : 2; since += dt; if ((look -= dt) < 0) { look = .6; if (since > 20 && !G.me.car) { const e = close(); if (e && begin(e)) return; } } wait -= dt * (odd ? 4 : 1); if (wait <= 0) { const m = G.me; if (!choose()) { tries++; wait = tries > 6 ? 25 : 4; } } } }
      K.update(dt); const w = performance.now() - t0; ms += (w - ms) * .02; if (w > worst) worst = w;
    },
  };
  return api;
}

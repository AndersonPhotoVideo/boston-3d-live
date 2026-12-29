import { BUSTED, BOOKED, HURT, TICKETS, PAID, DONUTS, REFUSED, CHARGES, SMELL, STEADY, WOBBLY, pick } from './law-words.js';

const { sin, cos, min, max, round, random, PI } = Math;

export function createScenes(G, kit, law, units) {
  const S = { on: false, ticket: null }, ui = () => G.mods.ui, sound = (n, o) => G.mods.sound?.play?.(n, o);
  const say = (who, text, o) => ui()?.say?.(who, text, o) || G.wait(2.4);
  const story = () => G.busy === 'story' || G.busy === 'cut';

  function pockets(want) { const n = min(G.cash, round(want)); return max(0, n); }
  async function elsewhere(lo, hi) {
    const p = kit.kerb(lo, hi, { hidden: false }) || kit.kerb(lo * .5, hi * 1.6, { hidden: false }); if (!p) { if (G.me.car) G.host.setDrive(false); return; }
    await G.teleport(G.there(p.x, p.z), p.h + PI / 2 + .3);
  }
  function rap() { const list = [...law.record].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, n]) => (CHARGES[k] || CHARGES.story) + (n > 1 ? ' x' + n : '')); return list.length ? list : ['Loitering with intent to loiter']; }

  async function bust(by) {
    if (S.on) return; S.on = true; const n = max(1, law.level), charges = rap(); closeTicket(); law.save.busts++; G.dirty();
    if (story()) { G.emit('busted', { level: n, by: by?.kind || 'car' }); law.clear(true); S.on = false; return; }
    const mine = G.claim('cut'), u = ui(), held = G.held; G.held = true; law.quiet(); sound('star'); u?.meter?.('arrest', null); u?.meter?.('hide', null);
    try {
      if (G.me.car && G.session?.car) { const c = G.session.car; c.vx = c.vy = 0; } G.mods.motors?.boost?.(false); u?.bars?.(true); u?.flash?.('#3b6cff');
      for (const f of units.feet) { f.a.mind?.end?.(); f.guard = 99; f.a.halt(); apart(f); f.a.face('you'); } const f = units.feet.filter(q => !q.down && q.d < 14).sort((a, b) => a.d - b.d)[0]; const star = f?.kind === 'duggan' || !f && n > 2, lines = BUSTED.filter(l => (l[0] === 'duggan') === star); f?.a.play('point'); units.cars.forEach(q => { if (q.role !== 'dead' && q.role !== 'leave') { q.car.stop(); q.car.siren(false); q.car.lights = true; } });
      const [who, text] = pick(lines.length ? star ? law.lines.duggan ||= lines : law.lines.cop ||= lines : BUSTED); await Promise.race([say(who, text, { ms: 3000 }), G.wait(6)]);
      await u?.fade?.(true, .35); units.purge(); law.clear(true); await elsewhere(38, 75); u?.bars?.(false); const fine = pockets(min(400, max(25 * n, G.cash * .1))); if (fine) G.spend(fine, 'Bail'); law.heal(1);
      await G.wait(.25); u?.fade?.(false, .45); sound('door', { vol: .7 });
      G.held = held || false; if (mine) G.release('cut'); G.emit('busted', { level: n, by: by?.kind || 'car', fine }); u?.banner?.("You've been booked, kid", pick(BOOKED), { tone: 'fail', stamp: 'Booked', ms: 5200, stats: [['Charge', charges[0]], ...(charges[1] ? [['Also', charges[1]]] : []), ['Bail', '$' + fine]] });
    } catch (e) { console.error('game law', e); u?.fade?.(false, .1); u?.bars?.(false); law.clear(true); }
    finally { G.held = held || false; if (mine) G.release('cut'); S.on = false; }
  }

  async function wasted(by) {
    if (S.on) return; S.on = true; closeTicket(); law.save.hurts++; G.dirty();
    if (story()) { G.emit('wasted', { by }); law.clear(true); law.heal(1); S.on = false; return; }
    const mine = G.claim('cut'), u = ui(), held = G.held; G.held = true; law.quiet(); u?.meter?.('arrest', null); u?.meter?.('hide', null);
    try {
      u?.flash?.('#c4171f'); u?.bars?.(true); sound('fail'); const cam = G.camera; let t = 0; const lean = G.reduced ? null : G.every(.001, () => { t += .016; }); void cam; await G.wait(.9); lean?.();
      await u?.fade?.(true, .5); units.purge(); law.clear(true); await elsewhere(50, 95); const bill = pockets(min(300, max(20, G.cash * .08))); if (bill) G.spend(bill, 'Ambulance'); law.heal(1); G.mods.motors?.wrecked && G.mods.motors.repair?.(); u?.bars?.(false);
      await G.wait(.3); u?.fade?.(false, .6); G.held = held || false; if (mine) G.release('cut'); G.emit('wasted', { by, bill }); u?.banner?.('Wicked hurt', pick(HURT), { tone: 'fail', stamp: 'Ouch', ms: 5200, stats: [['Ambulance', '$' + bill], ['Dignity', 'Lost at scene']] });
    } catch (e) { console.error('game law', e); u?.fade?.(false, .1); u?.bars?.(false); law.clear(true); law.heal(1); }
    finally { G.held = held || false; if (mine) G.release('cut'); S.on = false; }
  }

  function closeTicket() { const t = S.ticket; if (!t) return; S.ticket = null; law.ticketing = false; if (!t.done) { t.done = true; ui()?.hush?.(); } }
  function apart(f) {
    if (f.d >= 2.5 || G.me.car || f.a.mount_ || f.a.body) return; const base = Math.atan2(f.a.x - G.me.x, f.a.z - G.me.z);
    for (const r of [2.6, 2.1]) for (const o of [0, .35, -.35, .7, -.7, 1.1, -1.1]) { const x = G.me.x + sin(base + o) * r, z = G.me.z + cos(base + o) * r; if (kit.clear(x, z, .4)) { f.a.x = x; f.a.z = z; return; } }
  }
  async function pullOver(unit) {
    for (const f of units.feet) if (!f.down) { f.a.halt(); apart(f); }
    if (S.on || S.ticket) return; law.ticketing = true; const t = S.ticket = { done: false, x: G.me.x, z: G.me.z, k: G.key }, price = pockets(45 + 15 * law.save.tickets % 60), poor = price < 45, treat = 20;
    if (unit.car) unit.car.stop(); else { unit.a.halt(); unit.a.face('you'); unit.a.play('talk'); unit.guard = 60; }
    if (G.me.car && night()?.drunk > 0 && !story()) return roadside(unit, t);
    const i = await say('cop', pick(TICKETS), { choices: [poor ? price ? `Empty my pockets ($${price})` : 'I have no money. None.' : `Pay the ticket ($${price})`, `Offer a donut ($${treat})`, 'Run'] });
    if (t.done) return; t.done = true; S.ticket = null; law.ticketing = false; if (unit.guard) unit.guard = 0;
    if (i === 0) { if (price) G.spend(price, 'Ticket'); law.save.tickets++; G.dirty(); law.clear(true); G.emit('ticket', { price }); say('cop', pick(PAID), { ms: 2200 }); }
    else if (i === 1) bribe(unit, treat); else { law.crime('run', null, { cop: true, level: 2 }); }
  }
  const night = () => G.mods.places?.shops?.night;
  async function roadside(unit, t) {
    const i = await say('cop', pick(SMELL), { choices: ['Take the test', 'Offer a donut ($20)', 'Run'] }); if (t.done) return; if (unit.guard) unit.guard = 0;
    if (i !== 0) { t.done = true; S.ticket = null; law.ticketing = false; if (i === 1) bribe(unit, 20); else law.crime('run', null, { cop: true, level: 2 }); return; }
    const r = await (await import('./places-night.js')).sobriety(G, { drunk: night().drunk, sound, test: window.sober }); if (t.done) return; t.done = true; S.ticket = null; law.ticketing = false; law.clear(true); G.emit('sobriety', { pass: r.pass });
    if (r.pass) { say('cop', pick(STEADY), { ms: 3400 }); return; }
    const price = pockets(120); if (price) G.spend(price, 'Roadside test'); law.save.tickets++; night().nap(); G.dirty(); G.host.setDrive(false); G.emit('ticket', { price }); say('cop', pick(WOBBLY), { ms: 4600 });
  }
  function bribe(unit, price = law.price()) {
    if (!G.spend(price, 'Donuts')) return false; const odds = [1, 1, .85, .6, .3, .1][law.level] ?? 1; law.save.bribes++; G.dirty();
    if (random() < odds) { G.emit('bribe', { ok: true, price }); say('cop', pick(DONUTS), { ms: 2400 }); law.clear(true); law.stat('bribed'); return true; }
    G.emit('bribe', { ok: false, price }); say('cop', pick(REFUSED), { ms: 2400 }); law.crime('bribe', null, { cop: true }); return false;
  }
  function update() {
    const t = S.ticket; if (!t) return; const p = t.k === G.key ? Math.hypot(G.me.x - t.x, G.me.z - t.z) : 99;
    if (p > (G.me.car ? 9 : 5)) { closeTicket(); units.feet.forEach(f => { f.guard = 0; }); law.crime('run', null, { cop: true, level: 2 }); }
  }
  return Object.assign(S, { bust, wasted, pullOver, bribe, update, closeTicket });
}

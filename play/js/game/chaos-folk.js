import { scene, shuffle, toward, turnTo } from './chaos-scene.js';

const { sin, cos, min, max, hypot, random, PI, abs } = Math;

const alibi = {
  id: 'alibi', title: 'A friend of Terry\'s', icon: 'star', weight: 0, foot: true, where: 'Monument Square', at: { k: 'charlestown', x: -219.2, z: -86.8, yaw: 0 },
  start(K, e) {
    const S = scene(K, e, { at: alibi.at }), terry = S.person('terry', 0, 0, PI); if (!terry) return null;
    return S.run(async () => {
      await S.meet(terry); await S.say(terry, 'ask'); let r = await S.reply(['What did you do?', 'I\'ll say it', 'No chance']); if (r === 2) return S.stay(terry);
      if (r === 0) { await S.say(terry, 'did'); if (await S.reply(['Fair enough', 'No chance']) === 1) return S.stay(terry); }
      const cop = S.person('pruitt', 17, 5, 0); if (!cop) return; cop.to(S.spot(1.6, 2), { speed: 1.05 }).then(() => { cop.face('you'); cop.watch('you'); });
      const PLACE = { bowling: 'We went bowling', trivia: 'Trivia night', movie: 'At the movies' }, where = shuffle(Object.keys(PLACE)), food = shuffle(['nachos', 'wings']), left = shuffle(['cramp', 'fire']);
      await S.say(terry, where[0]); await S.say(terry, food[0]); await S.say(terry, left[0]); if (S.far(cop, terry) > 5) await S.say(terry, 'here'); await S.until(() => S.far(cop, terry) < 3.4, 9);
      cop.face('you'); terry.play('phone'); await S.say(cop, 'open'); await S.say(cop, 'where'); let good = 0;
      const first = shuffle([where[0], where[1]]), a = await S.reply([...first.map(k => PLACE[k]), 'He told me to lie']);
      if (a === 2) { await S.say(cop, 'rat'); S.pay(20, 'Honest citizen'); S.remember('terry', 'wronged'); terry.play('cower'); await S.say(terry, 'rat'); terry.play('idle'); S.leave(cop, 30, 6, 1.4); S.leave(terry, 30, 4, 1.4); return; }
      const mark = async (ok, yes, no) => { if (ok) good++; else terry.play('hands'); await S.say(cop, ok ? yes : no); terry.play('idle'); }; await mark(first[a] === where[0], 'ok1', 'bad1');
      await S.say(cop, 'ate'); const FOOD = { nachos: 'The nachos', wings: 'The wings' }, two = shuffle(['nachos', 'wings']), b = await S.reply([...two.map(k => FOOD[k]), 'We shared']); if (b === 2) { await S.say(terry, 'save'); good += .5; } else await mark(two[b] === food[0], 'ok2', 'bad2');
      await S.say(cop, 'left'); const OUT = { cramp: 'I got a cramp', fire: 'There was a fire' }, end = shuffle(['cramp', 'fire']), c = await S.reply(end.map(k => OUT[k])); await mark(end[c] === left[0], 'ok1', 'bad2');
      if (good < 1.5) { await S.say(cop, 'nab'); await S.say(terry, 'lost'); terry.play('hands'); S.leave(cop, 32, 6, 1.3); S.leave(terry, 32, 4, 1.3); return; }
      await S.say(cop, good >= 2.5 ? 'clear' : 'half'); S.leave(cop, 34, 6); await S.pause(1.4); await S.say(terry, good >= 2.5 ? 'won' : 'close'); S.pay(good >= 2.5 ? 60 : 30, 'Alibi'); S.remember('terry', 'helped'); terry.play('cheer');
    });
  },
};

const ITEMS = [['lamp', 1], ['chair', 1], ['tv', .5], ['ironing', 1], ['carton', .8], ['general2', .5], ['toilet', .9]];
const windowScene = {
  id: 'window', title: 'Fine', icon: 'home', weight: 0, foot: true, where: 'Salem Street, North End', at: { k: 'northend', x: -7.8, z: 295, yaw: 1.917, wall: 3 },
  start(K, e) {
    const at = windowScene.at, G = K.G, S = scene(K, e, { at }), nico = S.person('nico', -1.2, -2.4, 0); if (!nico) return null; const up = 4.1, ledge = S.at(at.wall - .55, 0), Y = G.ground(ledge.x, ledge.z) + up;
    const deck = K.thing('landing', ledge.x, ledge.z, { h: ledge.h, up, mid: 0, dead: true, quiet: true }), angela = S.person('angela', at.wall - .5, 0, PI, { exact: true, solid: false, tough: true, indoors: false }); if (!angela) return null;
    angela.floor = () => Y + .03; angela.y = Y; angela.face(toward(nico)); nico.face(toward(angela)); S.tick = () => { angela.y = Y + .03; }; let caught = 0, thrown = 0;
    async function hurl([name, size]) {
      let p = null; for (let i = 0; i < 12 && !p; i++) { const f = at.wall - 2.9 - random() * 2.1, l = (random() - .5) * 7, q = S.at(f, l); if (hypot(q.x - nico.x, q.z - nico.z) > 1.3 && hypot(q.x - G.me.x, q.z - G.me.z) < 5.2 && K.free(q.x, q.z, .5)) p = q; } if (!p) p = S.open(at.wall - 3.8, 1); thrown++;
      const mark = K.thing('drop', p.x, p.z, { up: .05, mid: 0, dead: true, quiet: true }); angela.play('throw'); await S.pause(.45); const o = S.at(at.wall - 1, 0), t = K.thing(name, o.x, o.z, { size, dead: true, clang: 'crash', last: 14 }), T = 1.75, h0 = up + 1.2; let u = 0; t.h = random() * 6; const x0 = t.x, z0 = t.z;
      const got = await new Promise(done => { S.until(dt => { u += dt; const k = min(1, u / T); t.x = x0 + (p.x - x0) * k; t.z = z0 + (p.z - z0) * k; t.up = max(0, h0 * (1 - k * k) + sin(k * PI) * 1.1); t.rx += dt * 3.2; t.h += dt * 2; mark.size = 1.5 - .75 * k; if (t.up < 1.5 && k > .6 && !G.me.car && hypot(G.me.x - p.x, G.me.z - p.z) < 1.15) { done(true); return true; } if (k >= 1) { done(false); return true; } return false; }, 4); });
      mark.free(); if (got) { caught++; t.free(); K.sound('coin', null, { vol: .5, rate: 1.3 }); K.confetti(p.x, G.ground(p.x, p.z) + 1.3, p.z, 8); G.mods.ui?.buzz?.(18); } else { t.up = 0; t.y = G.ground(p.x, p.z); t.toss((random() - .5) * 2, 1.6, (random() - .5) * 2, 6); t.lay = random() < .5 ? 1.5 : 0; K.sound('crash', p, { vol: .45, rate: 1.2 }); K.fx()?.dust(p.x, t.y, p.z, .8); }
      return got;
    }
    return S.run(async () => {
      await S.meet(nico, { near: 17, label: 'Help Nico' }); await S.say(angela, 'a1'); await S.say(nico, 'ask'); const r = await S.reply(['Point me at it', 'What did you say?', 'Your problem']); if (r === 2) return S.stay(nico); if (r === 1) await S.say(nico, 'did');
      nico.play('cower'); await S.say(angela, 'a2'); const talk = [null, () => S.say(angela, 'a3', { over: true }), null, () => S.say(angela, 'a4', { over: true }), null, null, () => S.say(angela, 'a5', { over: true })]; let hit = 0, miss = 0;
      for (let i = 0; i < ITEMS.length; i++) { talk[i]?.(); const got = await hurl(ITEMS[i]); if (i === 6) S.say(nico, 'toilet', { over: true }); else if (got && ++hit <= 2 && !K.says) S.say(nico, 'good' + hit, { over: true }); else if (!got && ++miss <= 2 && !K.says) S.say(nico, 'miss' + miss, { over: true }); await S.pause(max(.35, 1.15 - i * .12)); }
      await S.until(() => !K.says, 4); nico.play('idle'); angela.face('you'); await S.say(angela, 'q'); const a = await S.reply(['The best I ever had', 'It was fine', 'I\'d have seconds']);
      if (a === 1 || a < 0) { await S.say(angela, 'fine'); await hurl(['general0', .5]); await S.say(nico, 'bad'); return; }
      await S.say(angela, a === 0 ? 'best' : 'seconds'); await S.say(nico, caught >= 5 ? 'won' : caught ? 'some' : 'bad'); if (caught) { S.pay(caught >= 5 ? 50 : 10 + caught * 6, 'Caught ' + caught + ' of ' + thrown); S.remember('nico', 'helped'); nico.play('cheer'); }
    });
  },
};

const spot = {
  id: 'spot', title: 'Hold this space', icon: 'car', weight: 0, foot: true, where: 'Newbury Street', at: { k: 'backbay', x: -88.3, z: -67.6, yaw: -1.62 },
  start(K, e) {
    const G = K.G, S = scene(K, e, { at: spot.at, leash: 60, limit: 200 }), W = G.city.world, r = W.nearestRoadPoint(S.at(0).x, S.at(0).z), denise = S.person('denise', 0, 1.4, PI); if (!denise) return null; const L = K.lane({ back: 95, fore: 95, wide: 5, from: S.at(0) }); if (!L) return null; e.L = L;
    const s0 = L.near(denise.x, denise.z), c0 = L.at(s0), side = ((denise.x - c0.x) * cos(c0.h) + (denise.z - c0.z) * sin(c0.h)) > 0 ? 1 : -1, off = side * max(1.6, L.w / 2 - 1.35), bay = L.at(s0, off), dir = side; const mark = K.thing('bay', bay.x, bay.z, { h: bay.h, up: .04, mid: 0, dead: true, quiet: true });
    const p2 = (s, o = off) => { const q = L.at(min(L.len - 2, max(2, s)), o); return G.there(q.x, q.z); }, inBay = () => { const c = L.at(s0, off); return !G.me.car && hypot(G.me.x - c.x, G.me.z - c.z) < 2.6; }; let sold = false, cars = [];
    async function arrive(id, kind, paint) { const s = L.at(max(3, min(L.len - 3, s0 - dir * 52)), side * L.w / 4), c = K.car(kind, s.x, s.z, dir > 0 ? s.h : s.h + PI, { paint, speed: 6 }); if (!c) return null; c.id_ = id; cars.push(c); let here = false; c.follow([p2(s0 - dir * 7.5, side * L.w / 4)], { speed: 8, legal: true }).then(() => { here = true; }); await S.until(() => here || hypot(c.x - L.at(s0, off).x, c.z - L.at(s0, off).z) < 8.5, 14); K.sound('horn', c, { vol: .5 }); return c; }
    const go = c => c && !c.freed && c.follow?.([p2(s0 + dir * 70, side * L.w / 4)], { speed: 9, legal: true }), take = c => c?.follow?.([p2(s0 + dir * 1.5)], { speed: 3.5, legal: false }), held = async s => { let out = 0; return S.until(dt => (out = inBay() ? 0 : out + dt) > 2.4, s).then(lost => !lost); };
    const lose = async (c, key) => { sold = true; take(c); if (key) await S.say(c, key); };
    return S.run(async () => {
      await S.meet(denise, { label: 'Stand still' }); await S.say(denise, 'ask'); let r = await S.reply(['What\'s in it for me?', 'Go get him', 'Try a garage']); if (r === 2) return S.stay(denise); if (r === 0) { await S.say(denise, 'worth'); if (await S.reply(['Go get him', 'Try a garage']) === 1) return S.stay(denise); }
      denise.face(null); denise.to(p2(s0 + dir * 24, side * (L.w / 2 + 1.6)), { speed: 2.4 }); await S.say(denise, 'go'); G.mods.ui?.objective?.('Stand in the space'); await S.until(inBay, 14); G.mods.ui?.objective?.(null); let cash = 0;
      const one = await arrive('pickup', 'pickup', '#8c2f2a'); if (one && !inBay()) await lose(one, 'thanks'); else if (one) { await S.say(one, 'move'); r = await S.reply(['It\'s taken', 'Twenty dollars', 'Go ahead']); if (r === 1) { await S.say(one, 'pay'); cash = 20; await lose(one); } else if (r === 2) await lose(one, 'thanks'); else { await S.say(one, 'taken'); go(one); } }
      if (!sold) { const two = await arrive('lexus', 'sedan', '#c9ced1'); if (two && !inBay()) await lose(two, 'deal'); else if (two) { await S.say(two, 'offer'); r = await S.reply(['Sold', 'Make it a hundred', 'It\'s taken']); if (r === 1) { await S.say(two, 'more'); r = await S.reply(['Sold', 'It\'s taken']) ? 2 : 0; if (!r) cash = 80; } else if (!r) cash = 60; if (r === 0) await lose(two, 'deal'); else { await S.say(two, 'leave'); go(two); } } }
      if (!sold) { const three = await arrive('pushy', 'suv', '#22262c'); if (three) { S.say(three, 'creep', { over: true }); three.follow([p2(s0 - dir * 3.4)], { speed: .9, legal: false }); if (await held(6.5)) { await S.say(three, 'quit'); three.backing = 0; go(three); } else await lose(three, 'won'); } }
      if (cash) S.pay(cash, 'Curb broker'); denise.to(p2(s0 + dir * 3.5, side * (L.w / 2 + 1.4)), { speed: 3.2 }); await S.until(() => S.far(denise) < 7, 9); denise.face('you');
      if (sold) { S.remember('denise', 'wronged'); await S.say(denise, 'sold'); return; }
      const gus = S.person('gus', dir * 15, 2.2, 0); await S.say(denise, 'back'); if (gus) { gus.to(S.spot(dir * 4.2, 1.8), { speed: 1.9 }); gus.play('wave'); await S.say(gus, 'found'); } denise.face(gus ? toward(gus) : 'you'); await S.pause(.5); await S.say(denise, 'end'); denise.face('you'); await S.say(denise, 'pay'); S.pay(50, 'Human parking cone'); S.remember('denise', 'helped');
    });
  },
};

const scalper = {
  id: 'scalper', title: 'Two together', icon: 'star', weight: 0, foot: true, where: 'Jersey Street, Fenway', at: { k: 'fenway', x: -118, z: -296, yaw: PI },
  start(K, e) {
    const G = K.G, S = scene(K, e, { at: scalper.at, leash: 70 }), murph = S.person('murph', 0, 0, 0); if (!murph) return null;
    return S.run(async () => {
      await S.meet(murph, { label: 'Tickets' }); await S.say(murph, 'open'); const price = [160, 120, 90, 60, 40, 25], shout = ['', 'p1', 'p2', 'p3', 'p4', 'p5'], snap = 32 + random() * 9; let i = 0, bought = 0, last = S.far(murph), top = last, tick = 0;
      const label = () => 'Buy $' + price[i], buy = () => { if (G.cash < price[i]) { S.say(murph, 'broke', { over: true }); return; } if (G.spend(price[i], 'Two tickets') !== false) bought = price[i]; };
      await S.until(dt => { const d = S.far(murph); K.prompt(!G.me.car && d < snap ? { label: label(), icon: 'cash', run: buy, near: .1 } : null); if (bought) return true; if (d > snap) return true; tick += dt; if (d > 4.5 && d > top + 2.6 && i < 5 && tick > 1.9 && !K.speaker) { top = d; tick = 0; i++; S.say(murph, shout[i], { over: true }); murph.play('wave'); } return false; }, 90); K.prompt(null);
      if (!bought) { await S.say(murph, 'gone'); return; } K.sound('coin', null, { vol: .5 }); S.say(murph, 'took', { over: true });
      const m = K.inMe(); let p = null; for (const a of [.5, -.5, 1.2, -1.2, 2.4, 3.1]) { const x = G.me.x + sin(m.h + a) * 13, z = G.me.z - cos(m.h + a) * 13; if (K.free(x, z, .4) && K.clearSight(G.me.x, G.me.z, x, z)) { p = { x, z }; break; } } if (!p) return; const here = G.here(scalper.at), f = (p.x - here.x), l = (p.z - here.z), base = S.at(0), fw = f * sin(base.h) - l * cos(base.h), rt = f * cos(base.h) + l * sin(base.h), doug = S.person('doug', fw, rt, 0); if (!doug) return;
      doug.to(G.there(G.me.x, G.me.z), { speed: 2.1, stop: 2.2 }); await S.until(dt => { tick += dt; if (tick > .8 && S.far(doug) > 2.6) { tick = 0; doug.to(G.there(G.me.x, G.me.z), { speed: 2.3, stop: 2.1 }); } return S.far(doug) < 3 && !K.says; }, 14); doug.halt(); doug.face('you'); await S.say(doug, 'ask'); const r = await S.reply(['They\'re $150', 'What have you got?', 'Take them']);
      let paid = 0, free = r === 2 || r < 0; if (r === 0) { await S.say(doug, 'high'); const q = await S.reply(['Ninety-five, then', 'Just the granola bar']); if (q === 1) free = true; else paid = 95; } else if (r === 1) { await S.say(doug, 'got'); paid = 95; }
      if (free) { doug.play('cheer'); await S.say(doug, 'free'); S.remember('doug', 'helped'); K.win(0, '', 120); K.confetti(doug.x, doug.y + 1.8, doug.z, 14); } else { S.pay(paid, bought < 95 ? `Scalped for $${95 - bought} profit` : 'Tickets'); doug.play('cheer'); await S.say(doug, 'paid'); } S.leave(doug, -20, 6, 2.6);
    });
  },
};

const couch = {
  id: 'couch', title: 'Take the other end', icon: 'home', weight: 0, foot: true, where: 'Huntington Avenue', at: { k: 'northeastern', x: -188, z: -243, yaw: -2.406, run: 30 },
  start(K, e) {
    const at = couch.at, G = K.G, S = scene(K, e, { at, leash: 26, limit: 190 }), tess = S.person('tess', 1.7, 0, PI); if (!tess) return null; const c0 = S.at(0, 0), sofa = K.thing('couch', c0.x, c0.z, { h: c0.h + PI / 2, up: 0, r: .1, dead: true, last: 14 });
    return S.run(async () => {
      await S.meet(tess, { label: 'Lift' }); await S.say(tess, 'ask'); const r = await S.reply(['Grab your end', 'What\'s it worth?', 'Bad back']); if (r === 2) return S.stay(tess); if (r === 1) await S.say(tess, 'pay'); await S.say(tess, 'up');
      let went = 0, held = false, drops = 0, strain = 0, halt = 0, nag = 0, told = 0; const stops = [9 + random() * 4], end = at.run, lift = () => { held = true; strain = 0; K.sound('whoosh', null, { vol: .25 }); };
      const seat = () => { const dx = G.me.x - tess.x, dz = G.me.z - tess.z, d = hypot(dx, dz) || 1, k = min(1.35, d / 2); sofa.x = tess.x + dx / d * k; sofa.z = tess.z + dz / d * k; sofa.y = G.ground(sofa.x, sofa.z); sofa.h = turnTo(tess, G.me) + PI / 2; return d; };
      lift(); const ok = await S.until(dt => {
        nag -= dt; if (!held) { sofa.up = max(0, sofa.up - dt * 4); tess.steer_ = [0, 0, null]; const d = S.far(sofa); K.prompt(d < 2.7 ? { label: 'Lift', icon: 'action', run: lift, near: .1 } : null); return drops >= 3; }
        K.prompt(null); const d = seat(); sofa.up = min(.55, sofa.up + dt * 1.6); sofa.rz = sin(e.t * 7) * .02 + (d > 3 ? .06 : 0); halt -= dt; const b = S.at(went + 1.7), want = halt > 0 ? 0 : 1.22; went = min(end, went + want * dt); K.steer(tess, b.x, b.z, null, 0, 0, 2.4, 2.2); tess.steer_[2] = turnTo(tess, G.me);
        const bad = d > 3.05 ? 1 : d < 1.55 ? -1 : 0; strain = bad ? strain + dt : max(0, strain - dt * 1.5); if (bad && strain > .45 && nag < 0) { nag = 3.4; S.say(tess, bad > 0 ? 'fast' : 'slow', { over: true }); }
        if (strain > 1.7 || d > 4.6) { held = false; drops++; strain = 0; K.sound('crash', sofa, { vol: .4, rate: .7 }); K.fx()?.dust(sofa.x, sofa.y, sofa.z, 1); S.say(tess, 'drop', { over: true }); G.mods.ui?.buzz?.(40); }
        if (stops.length && went > stops[0]) { stops.shift(); halt = 1.7; S.say(tess, 'stop', { over: true }); nag = 3; } else if (told === 0 && went > 4) { told = 1; S.say(tess, 'm1', { over: true }); nag = 4; } else if (told === 1 && went > 14.5 && !K.says) { told = 2; S.say(tess, 'm2', { over: true }); nag = 4; } return went >= end;
      }, 110); K.prompt(null); tess.steer_ = null; sofa.up = 0; sofa.rz = 0; tess.face('you');
      if (drops >= 3) { const w = { x: sofa.x, z: sofa.z, h: sofa.h }; sofa.free(); K.thing('crumple', w.x, w.z, { h: w.h, mid: 0, dead: true, last: 14 }); K.sound('crash', w, { vol: .7, rate: .6 }); await S.say(tess, 'broke'); S.pay(10, 'Two chairs'); return; } if (!ok) { await S.say(tess, 'lost'); return; }
      await S.say(tess, 'door'); await S.say(tess, 'door2'); const q = await S.reply(['Take the door off', 'Leave it here', 'Sit on it']);
      if (q === 1) { S.say(tess, 'leave', { over: true }); await S.pause(1.6); K.sound('whoosh', sofa, { vol: .6 }); K.fx()?.dust(sofa.x, sofa.y, sofa.z, 1.4); sofa.free(); await S.until(() => !K.says, 5); S.pay(25, 'Furniture, briefly'); }
      else if (q === 2) { tess.face(null); const p = S.at(at.run, 0); tess.x = sofa.x; tess.z = sofa.z; tess.h = sofa.h; tess.solid = false; tess.play('sit'); tess.seat = .5; await S.say(tess, 'sit'); S.pay(25, 'Sidewalk furniture'); S.remember('tess', 'helped'); await S.pause(2.4); }
      else { S.say(tess, 'hinges', { over: true }); K.sound('punch', sofa, { vol: .5, rate: .7 }); await S.pause(1); const w = S.at(at.run + 1.6, 1.6); K.thing('door', w.x, w.z, { h: w.h, rx: 0, mid: 0, size: 1.3, dead: true, last: 12 }); K.sound('crash', w, { vol: .4 }); await S.until(() => !K.says, 6); S.pay(25, 'Moving day'); S.remember('tess', 'helped'); }
    });
  },
};

export const FOLKS = [alibi, windowScene, spot, scalper, couch];

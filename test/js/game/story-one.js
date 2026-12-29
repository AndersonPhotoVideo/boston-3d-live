import { clamp, pick } from './story-kit.js';
import { createCoach } from './story-coach.js';
import { gallop, feast } from './story-horse.js';

const { PI, abs, sin, cos, max, min, random } = Math, D = PI / 180;
const bb = (x, z) => ({ k: 'backbay', x, z }), ne = (x, z) => ({ k: 'northend', x, z }), cv = (x, z) => ({ k: 'civic', x, z });
export const NANA = m => { const n = m.place('nana', 'northend', -35.5, 139.05), r = m.road(n), a = m.here(r.spot), b = m.here(n), d = Math.hypot(b.x - a.x, b.z - a.z) || 1, k = Math.min(1, (r.width / 2 + .9) / d); return m.game.there(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k, 'northend'); };
const JOE = m => m.place('joes', 'civic', 55.4, 105.4);
const TRUCK = ['glazed', 'southie-smidge'], G_car = m => m.game.me.car, lightRoads = (m, k) => m.each(() => { const s = m.game.life?.traffic?.sim; if (s) { s.light = k(); s.lightFor = 3; } });

const prologue = {
  id: 'prologue', title: 'Donut Disturb', by: 'fitzy', icon: 'donut', at: bb(78, 35), pitch: 'Fitzy has a truck. Do not ask about the truck.', par: [270, 420], clean: [8, 18], pay: 500, hard: 0.85, moral: 'You delivered nothing, to nobody, at great speed.',
  unlock: { id: 'nana', text: 'Nana\'s kitchen is home now. Save, eat, repeat.' },
  then: { id: 'after0', name: 'Nana Dot', lines: [['dot', 'Mack? Some bastard moved my cone.'], ['dot', 'I know you\'re right outside. I like the phone.']] },
  stages: [
    async m => {
      const { S } = m.cut, G = m.game; lightRoads(m, () => .1); if (m.ui && !m.bot && !m.again) { m.ui.bars(true); m.ui.fade(true, .01); await m.hold(m.cast?.dressed?.('fitzy', 'mack', 'cop') || Promise.resolve()); await m.ready([{ say: ['fitzy', 'Mack! Thank Christ. Don\'t look at the truck.'] }, { say: ['fitzy', 'You looked at the fuckin\' truck.'] }], 9); }
      const { spot: at, yaw } = m.v.lane ||= m.lane(bb(70, 25), 86 * D); m.dark('day');
      const truck = m.get('van', () => m.car(TRUCK, at, yaw)), fitzy = m.get('fitzy', () => m.actor('fitzy', bb(71.6, 31), 180 * D)), mack = m.get('mack', () => m.actor('mack', bb(72.4, 33.3), -20 * D)), cop = m.get('cop', () => m.actor('cop', bb(63.6, 32.2), 90 * D));
      if (m.ui && !m.bot && !m.again) { await m.wait(.15); m.ui.fade(false, .5); }
      await m.scene({ at: bb(72, 33), yaw: 0 }, [
        { from: { on: fitzy, r: .5, u: 1.5, f: 2.7 }, to: { on: fitzy, r: .3, u: 1.55, f: 2.1 }, look: { on: fitzy, u: 1.4 }, fov: 38, t: 2.4, music: 'comedy', act: () => m.act(fitzy, 'wave'), say: ['fitzy', 'Mack! Thank Christ. Don\'t look at the truck.'] },
        S.close(mack, { side: -1, t: 1.1, act: () => mack.face(truck.spot) }),
        { from: [-2.4, 1.2, 2.2], to: [-2.9, 1.9, .6], look: { on: truck, u: 1.8 }, lookTo: { on: truck, u: 2.2 }, fov: 48, wide: true, t: 2.6, act: () => m.act(fitzy, 'talk'), say: ['fitzy', 'You looked at the fuckin\' truck.'] },
        S.close(mack, { side: 1, t: 1.8, say: ['mack', 'Nine minutes. I been home nine fuckin\' minutes.'] }),
        S.two(fitzy, mack, { side: 1, t: 2.6, act: () => { mack.face(fitzy.spot); fitzy.face(mack.spot); }, say: ['fitzy', 'Yeah, it\'s stolen. Big whoop. Get in, you\'re driving.'] }),
        S.close(mack, { side: -1, t: 1.2, say: ['mack', 'Why am I driving?'] }),
        S.over(mack, fitzy, { t: 2.4, act: () => m.act(fitzy, 'talk'), say: ['fitzy', '\'Cause I showed up shitfaced to my own drunk driving hearing. Get in!'] }),
        { from: { on: cop, r: 1.6, u: 1.3, f: 3.4 }, to: { on: cop, r: 1.1, u: 1.5, f: 2.6 }, look: { on: cop, u: 1.55 }, fov: 38, t: 1.7, act: () => { m.act(cop, 'point'); m.sfx('siren', { at: cop.spot, vol: .5 }); }, say: ['cop', 'GET OUT OF THE FUCKIN\' TRUCK!'] },
        S.over(fitzy, cop, { back: 1.5, fov: 32, t: 1.5, act: () => { fitzy.face(cop.spot); mack.face(cop.spot); cop.to(m.off(fitzy.spot, -2.2, 0), { speed: 3 }); }, say: ['fitzy', 'Yeah. So. He saw me.'] }),
      ], { face: yaw });
      m.free(truck, fitzy, mack); ['van', 'fitzy', 'mack'].forEach(m.drop); await m.hold(m.mount(TRUCK)); await m.hold(m.drive(at, yaw)); G.emit('flash', {});
    },
    async m => {
      const G = m.game, coach = createCoach(m); lightRoads(m, () => m.v.taught ? .3 : .1); m.cast?.dressed?.('duggan', 'horse'); if (!m.v.taught && !m.again) { m.unmark(); m.mark(bb(861, -376), { r: 7 }); await coach.lesson(coach.wheel()); m.v.taught = true; }
      m.music('chase'); m.each(() => { if ((m.motors?.damage || 0) > .55) { m.motors.repair(); m.sfx('punch'); m.bark('fitzy', ['Fuck it. Didn\'t need that part.', 'I got tape. Keep driving.', 'It\'s supposed to sound like that now.']); } }); let dozen = 0, fed = 0, loose = 0, hungry = false; const cops = [], full = () => cops.filter(c => c.on);
      const add = (d, side, a) => { const c = m.car(['police'], m.behind(d, side), G.me.yaw); c.siren?.(true); const o = { c, on: true, a, off: false }; cops.push(o); return o; };
      const drop = () => {
        const y = G.me.yaw, from = { x: G.me.x - sin(y) * 4, y: G.ground(G.me.x, G.me.z) + 1.6, z: G.me.z + cos(y) * 4 }; m.props.toss('donut', 9, from, { v: 4, up: 3, scale: 2.1, life: 9, dir: [-sin(y) * .7, cos(y) * .7] }); m.props.toss('donutbox', 1, from, { v: 2, up: 3, scale: 1.6 }); m.sfx('whoosh'); dozen++; loose = 1.1;
      };
      const lost = new Map(), rejoin = (a, dt, reach, wait, back, side = 0) => { const n = m.far(a) > reach ? (lost.get(a) || 0) + dt : 0; lost.set(a, n < wait ? n : 0); if (n < wait) return false; const s = m.behind(back, side), p = m.here(s); if (a.place) a.place(s, G.me.yaw); else Object.assign(a, { x: p.x, z: p.z, h: G.me.yaw + p.turn, v: 0, vx: 0, vz: 0, path: null }); return true; };
      m.button('dozen', { label: 'Drop a dozen', run: drop, cool: 1.7, when: () => full().length > 0 || hungry });
      add(30, 0, .35); m.chat([['fitzy', 'Drive! DRIVE, for Christ\'s sake!'], ['fitzy', 'Wait. Chuck the donuts at \'em! They\'re cops, Mack, they can\'t fuckin\' help it!']]);
      const lines = ['It\'s workin\'! He pulled over! He brought his own fuckin\' napkin!', 'Two down! He says it\'s for his wife! It ain\'t for his wife!'];
      m.each(dt => {
        if (abs(G.me.speed) > 4 || fed) for (const o of cops) if (!o.off) { o.off = true; o.c.chase({ aggression: o.a }); }
        for (const o of full()) if (rejoin(o.c, dt, 110, 6, 30)) o.off = false;
        loose -= dt; if (!m.cut.on && abs(G.me.speed) > 6 && random() < dt * 1.1) { const y = G.me.yaw; m.props.toss('donut', 1, { x: G.me.x - sin(y) * 3, y: G.ground(G.me.x, G.me.z) + 2.4, z: G.me.z + cos(y) * 3 }, { v: 3, up: 4, scale: 1.7, life: 6 }); }
        for (const o of full()) if (!hungry && loose > 0 && m.far(o.c) < 45) { o.on = false; loose = 0; o.c.stop?.(); o.c.park?.(); o.c.siren?.(false); const s = o.c.spot; G.after(.8, () => { if (!m.ended) { const a = m.actor('cop', m.off(o.c, 2.2, .5)); a.hold?.('donut'); m.act(a, 'cheer'); } }); m.sfx('cheer', { at: s }); m.chat([['fitzy', lines[fed++] || 'Another one! It\'s like feedin\' ducks, but with guns!']]); break; }
      });
      const far = () => m.far(bb(867, -300));
      const go = m.go(bb(861, -376), { text: 'Floor it to Charles Street', sub: 'Feed the cops', r: 16, car: true }); go.catch(() => {});
      const drops = n => () => dozen > n, tap = (text, sub, n) => coach.tip({ text, sub, at: '#g-act', keyAt: '#g-act', next: 'Got it', under: true, done: drops(n) });
      tap(coach.say('Tap Drop a dozen', 'Press E to drop a dozen'), 'Do it while the cop is right behind you.', 0);
      await m.until(() => fed >= 1 || far() < 380, { kind: 'press', press: drop, also: go }); add(26, 2, .6); add(34, -2, .5); m.sfx('siren', { vol: .6 });
      let run = 0; await m.until(dt => (run += dt) > 9 || far() < 230, { kind: 'press', press: drop, also: go });
      while (full().length < 2) add(26 + full().length * 8, full().length ? -2 : 2, .5); await m.hold(m.cast?.dressed?.('duggan', 'horse') || Promise.resolve());
      hungry = true; await gallop(m, TRUCK, full()); for (const o of full()) o.c.chase({ aggression: .35 });
      const horse = m.has('biscuit'), before = dozen; let t = 0; m.goal('Feed the horse', 'Drop a dozen, anywhere'); tap(coach.say('Drop a dozen for the horse', 'Press E to feed the horse'), 'Anywhere works. Biscuit will smell them.', before);
      const chase = m.each(dt => { rejoin(horse, dt, 45, 3, 20); if ((t += dt) > .4) { t = 0; const d = m.far(horse); horse.to(m.behind(d > 12 ? 3 : 7), { speed: clamp(abs(G.me.speed) + (d - 9) * .6, 4, 17), through: true }); } });
      await m.until(() => dozen > before, { kind: 'press', press: drop }); await m.wait(.7); chase(); await feast(m, full()); hungry = false; loose = 0;
      m.music('chase'); m.goal('Lose the cops', 'Drop donuts or outrun them'); for (const o of full()) if (m.far(o.c) > 60) rejoin(o.c, 9, 0, 1, 30);
      let clear = 0, lost_ = 0; await m.until(dt => { lost_ += dt; clear = full().every(o => m.far(o.c) > 95) ? clear + dt : 0; return !full().length || clear > 2.5 || lost_ > 45; }, { kind: 'press', press: drop });
      for (const o of full()) { o.on = false; o.c.stop?.(); o.c.siren?.(false); } m.goal('Drive to Nana\'s', 'North End'); await m.wait(4);
      m.v.dozen = dozen; m.free(cops.map(c => c.c)); m.drop('biscuit'); m.drop('duggan');
    },
    async m => {
      const n = m.road(NANA(m)); lightRoads(m, () => .4); m.music('comedy'); m.each(() => { if ((m.motors?.damage || 0) > .55) { m.motors.repair(); m.sfx('punch'); m.bark('fitzy', ['Fuck it. Didn\'t need that part.', 'I got tape. Keep driving.', 'It\'s supposed to sound like that now.']); } }); 
      m.chat([['fitzy', 'Alright. Don\'t hit me. I gotta tell you somethin\'.'], ['fitzy', 'I owe fifty grand to Chip Worthington the Fourth. By Christmas. The prick\'s got a number in his name.'], ['mack', 'Who the fuck lends YOU fifty grand?'], ['fitzy', 'He asked for collateral. I was so hammered I thought it was a salad.'], ['mack', 'What did you put down, Fitzy?'], ['fitzy', 'So now he\'s flattenin\' Nana\'s building. For micro-lofts.'], ['mack', 'You dumb son of a bitch.'], ['fitzy', 'She don\'t know that part. You tell her, she\'ll bury me in the yard. She\'s got the spot picked out.'], ['fitzy', 'You know what a micro-loft is? You can take a shit and fry an egg without standin\' up. Three grand a month.'], ['fitzy', 'So we get fifty grand. Or we piss him off so bad he leaves Boston.'], ['fitzy', 'I never made fifty grand in my life. But I been pissin\' people off since birth.'], ['fitzy', 'He tipped me in oat milk once. I\'d have burned his boat for less.']], .9);
      await m.go(n.spot, { text: 'Drive to Nana\'s', sub: 'North End', r: 12, slow: 5, leash: 3, keep: m.markAt });
      await m.heard(20); await m.wait(.3);
      if (!m.bot && m.ui && !m.v.walked) { m.goal('Go see Nana', 'On foot'); m.mark(NANA(m), { r: 2 }); const coach = createCoach(m); await coach.lesson(coach.foot(NANA(m))); m.v.walked = true; m.unmark(); if (G_car(m)) await m.hold(m.walk(null)); }
    },
    async m => {
      const { S } = m.cut, n = NANA(m), dot = m.get('dot', () => m.actor('dot', n, 0)), side = m.yawTo(n, m.mine()); dot.face(m.mine());
      const f = m.get('f2', () => m.actor('fitzy', m.off(n, 1.6, 2.4, side), side + PI)), k = m.get('k2', () => m.actor('mack', m.off(n, .2, 2.6, side), side + PI));
      f.face(n); k.face(n); m.free(m.has('cop')); m.drop('cop');
      await m.scene({ at: n, yaw: side }, [
        { from: [3.2, 1.2, 7], to: [2.4, 1.6, 5.2], look: { on: dot, u: 1.4 }, fov: 40, t: 2.8, act: () => m.act(dot, 'talk'), say: ['dot', 'You\'re late, and you smell like a fryer\'s ass. Sit.'] },
        S.close(f, { t: 2, say: ['fitzy', 'Nana, we got donuts.'] }), S.close(dot, { t: 2.4, side: -1, act: () => m.act(dot, 'talk'), say: ['dot', 'You got ONE donut. The rest are all over Boylston. I seen it on the news, you moron.'] }),
        S.two(dot, k, { t: 2.6, say: ['dot', 'Forty years in that kitchen, Mack. I buried a husband out of that kitchen. I\'m not goin\' nowhere.'] }),
        S.close(k, { t: 1.6, say: ['mack', 'When does he want you out?'] }), S.close(dot, { side: 1, t: 2.8, say: ['dot', 'Christmas Eve. The little prick sent a card. It\'s got a snowman on it.'] }),
        S.close(dot, { d: 1.35, t: 2.8, act: () => m.act(dot, 'point'), say: ['dot', 'So we ruin that little shit\'s whole life. But first, you eat.'] }),
      ], { face: side + PI });
    },
  ],
};

const JUNK = [['toilet', ne(-60, 262), 'Prince Street', 'THAT\'S A FAMILY TOILET!'], ['santa', ne(-40, 135), 'Hull Street', 'NOT SANTA! He\'s load-bearing!'], ['ironing', ne(-60, 180), 'Sheafe Street', 'I was still using that, ya animal!'], ['weatherman', ne(110, 130), 'Charter Street', 'PUT THE WEATHERMAN DOWN!'], ['chair', ne(180, 190), 'Hanover Street', 'My chair! That chair has seniority!']];
const saver = {
  id: 'saver', title: 'Space Saver', by: 'dot', icon: 'ticket', after: ['prologue'], at: m => m.road(NANA(m)).spot, pitch: 'Somebody moved Nana\'s cone. There are rules.', par: [330, 480], clean: [22, 40], pay: 1000, hard: 0.9, moral: 'It is legally parked. God help us all.',
  unlock: { id: 'cone', text: 'Nana owes you a favour. Two new jobs on the map.' },
  then: { id: 'after1', name: 'Fitzy', lines: [['fitzy', 'Joe needs a driver. It\'s coffee this time. Actual coffee.'], ['fitzy', 'And Chip\'s movers are in town. I got an idea. It\'s a low fuckin\' bridge.']] },
  stages: [
    async m => {
      const { S } = m.cut, n = NANA(m), bay = m.along(n, 0, 0), y = bay.yaw, side = m.gap(m.off({ ...bay, spot: bay.spot }, 2, 0), n) < m.gap(m.off({ ...bay, spot: bay.spot }, -2, 0), n) ? 1 : -1; m.v.bay = m.off(bay, side * max(1.2, bay.width / 2 - 1.4), 0); m.v.yaw = y; m.dark('day');
      const car = m.get('lease', () => m.car(['hatch', 'comm-coupe', 'sedan'], m.v.bay, y, { paint: '#e8f0f2' })), row = side * max(.6, bay.width / 2 - 1), dot = m.get('dot', () => m.actor('dot', m.off(bay, row, 4.2))), bro = m.get('bro', () => m.actor('jogger', m.off(bay, row, 6.6)));
      const cone = m.get('cone', () => m.prop('cone', m.off(bay, row - side * 1.1, 5.2), { yaw: 1 })); cone.mesh.rotation.z = 1.4; dot.face(bro.spot); bro.face(dot.spot);
      await m.scene({ at: m.v.bay, yaw: y }, [
        { from: { on: cone, r: -side * 2.4, u: .5, f: 1.6, flat: true }, to: { on: cone, r: -side * 1.8, u: .7, f: 1.1, flat: true }, look: { on: cone, u: .4 }, fov: 40, t: 2.6, music: 'tension', say: ['dot', 'Thirty-one years I have parked there.'] },
        S.close(dot, { side, t: 2.4, act: () => m.act(dot, 'point'), say: ['dot', 'I shoveled that spot in the blizzard of \'78. Pregnant. With a spoon.'] }),
        S.close(bro, { side: -1, t: 2.4, music: 'comedy', act: () => m.act(bro, 'talk'), say: ['bryce', 'Chip Worthington said the spot comes with my apartment.'] }),
        S.close(bro, { t: 2.4, act: () => m.act(bro, 'shrug'), say: ['bryce', 'Lady, it\'s a public street. I moved your little cone.'] }),
        S.close(dot, { side: -side, d: 1.25, t: 1.8, say: ['dot', 'Little.'] }),
        S.two(dot, bro, { side: -side, t: 2.2, act: () => m.act(dot, 'talk'), say: ['dot', 'Mack. Use the car. Be polite. Nah, fuck polite.'] }),
      ]);
      if (!m.me.car) await m.hold(m.drive(m.off({ spot: bay.spot, yaw: y }, 0, -15), y));
      const from = { ...car.spot }; m.goal('Push Bryce\'s car out of the spot', 'Gently. Or not.'); if (!m.me.car) { m.goal('Get in a car', 'Any car. You know how this works.'); await m.until(() => m.me.car, { kind: 'car' }); m.goal('Push Bryce\'s car out of the spot', 'Gently. Or not.'); }
      m.mark(car, { ring: false, icon: 'target', colour: '#ff4a3d', route: false }); m.meter('push', { label: 'Un-parked', value: 0, tone: 'gold' }); let sum = 0;
      m.each(() => { if (m.far(car) < 6 && abs(m.me.speed) > 1) m.bark('bryce', ['Bro! That\'s a LEASE!', 'Do you know who my landlord is?', 'I have a podcast! I will talk about this!', 'It\'s got four hundred miles on it!'], 3.5); });
      await m.until(() => { sum = clamp(m.gap(car.spot, from) / 12, 0, 1); m.meter('push', { label: 'Un-parked', value: sum, tone: 'gold' }); return sum >= 1; }, { kind: 'push', thing: car, from }); m.meter('push', null); m.unmark(); m.sfx('cheer');
    },
    async m => {
      m.free(m.has('lease'), m.has('bro')); m.drop('lease'); m.drop('bro'); const cone = m.get('cone2', () => m.prop('cone', m.v.bay));
      m.chat([['dot', 'Now somebody took my OTHER cone. It\'s the whole street, Mack.'], ['dot', 'They all got a letter from Chip. Cash for the building, sign by Friday. Half of them have the pen out.'], ['dot', 'You want war? Take ALL their space savers. Every last one.'], ['mack', 'How the fuck does stealin\' a toilet help?'], ['dot', 'Gets \'em outside. Nobody signs shit while they\'re out in the street screamin\'.']]); m.music('chase');
      const left = JUNK.map(([name, at, where, yell], i) => { const r = m.road(at), side = i % 2 ? 1 : -1, s = m.off(r, side * max(.3, r.width / 2 - 2.6), 0); return { name, where, yell, s, p: m.prop(name, s, { yaw: r.yaw + (side > 0 ? -1 : 1), scale: 1.25 }), owner: m.actor(pick(['clerk', 'jogger', 'bouncer']), m.off(r, side * (r.width / 2 + 1.6), 1), r.yaw) }; });
      if (!m.me.car) { m.goal('Get back in a car'); await m.until(() => m.me.car, { kind: 'car' }); }
      const c = m.clock(150, 'Neighbours wake up in', 'The whole block came out. In slippers. With shovels.', 'dot'); let n = 0, now = null, load = [];
      const nearest = () => left.reduce((a, b) => !a || m.far(b.s) < m.far(a.s) ? b : a, null);
      await m.until(dt => {
        const o = nearest(); if (o !== now) { now = o; m.goal('Steal every space saver', `${n} of 5. Next: ${o.where}`); m.mark(o.s, { r: 4, icon: 'ticket' }); }
        if (m.far(o.s) < 6.4) { left.splice(left.indexOf(o), 1); n++; const p = m.here(o.s); m.props.toss(o.name, 1, { x: p.x, y: m.game.ground(p.x, p.z) + 1, z: p.z }, { v: 6, up: 9, life: 4 }); o.p.free(); m.sfx('crash', { at: o.s, vol: .5 }); m.sfx('coin'); o.owner.to(m.mine(), { speed: 3.4 }); m.act(o.owner, 'cheer'); m.chat([['neighbour', o.yell]], 0); c.add(6); now = null; return !left.length; }
      }, { kind: 'pick', next: () => nearest()?.s }); c.off(); m.unmark(); load = null; void cone;
    },
    async m => {
      m.music('tension'); const start = m.along(m.v.bay, 62), G = m.game; let crullers = 14;
      m.chat([['dot', 'Hear that? Five families in their bathrobes, callin\' each other assholes. That\'s a neighborhood.'], ['dot', 'Good. Now I want something in that spot nobody will EVER move.'], ['dot', 'Duggan\'s on the phone with her lawyer. Her horse is right there.']]);
      const horse = m.get('horse', () => m.actor('horse', start.spot, start.yaw + PI)), duggan = m.get('dug', () => m.actor('duggan', m.off(start, 2.6, 5), start.yaw + PI)); m.act(duggan, 'phone');
      await m.go(horse, { text: 'Go to the police horse', sub: 'On foot. Casually.', r: 7, foot: true, icon: 'star' });
      m.chat([['fitzy', 'She\'s on hold. She looks up, you FREEZE. Don\'t even scratch your balls.']]);
      let look = 0, next = 5, busted = 0, eye = 0, at = null, fed = 0, dry = 0, spare = 0; const drop = () => { if (crullers-- <= 0) return; const p = m.behind(-3.2); at = p; const h = m.here(p); const q = m.props.toss('donut', 1, { x: h.x, y: G.ground(h.x, h.z) + 1.4, z: h.z }, { v: .1, up: 1, scale: 1.8, life: 7 }); void q; fed++; horse.to(p, { speed: 1.9 }); m.goal('Lead Biscuit to Nana\'s spot', `${max(0, crullers)} crullers left. Freeze when Duggan looks.`); };
      m.button('cruller', { label: 'Drop a cruller', run: drop, cool: 1.6, when: () => m.far(horse) < 16 && look <= 0 && crullers > 0 }); m.goal('Lead Biscuit to Nana\'s spot', '14 crullers left. Freeze when Duggan looks.'); m.mark(m.v.bay, { r: 3 });
      const cone = m.own(m.props.sector(26, .5, '#ff4a3d')); let trail = 0;
      m.each(dt => {
        const p = m.here(duggan); eye += ((look > 0 ? 1 : 0) - eye) * min(1, dt * 6); cone.mesh.visible = eye > .05; cone.set(p.x, G.ground(p.x, p.z), p.z, m.yawTo(duggan, m.mine()) + p.turn, eye);
        if (look > 0) { look -= dt; if (!m.bot && !m.me.car && abs(m.me.speed) > .5 && look < 2) busted += dt * m.ease; if (look <= 0) { m.act(duggan, 'phone'); next = 4 + random() * 5; m.bark('duggan', ['Yes I\'ll hold. I\'ve BEEN holding.', 'No, HE kept the boat. I kept the kayak.', 'What do you mean it\'s billable?'], 1); } }
        else { next -= dt; if (next < 0) { look = 2.7; duggan.halt?.(); duggan.face(m.mine()); m.act(duggan, 'idle'); m.sfx('star', { vol: .5 }); m.toast('FREEZE!', { tone: 'bad', ms: 1300 }); } else if ((trail += dt) > 1) { trail = 0; if (m.gap(duggan, horse) > 11) duggan.to(m.off(horse, 1.5, -8), { speed: 1.7 }); } busted = max(0, busted - dt * .1); }
        m.meter('dug', { label: 'Duggan notices', value: busted, tone: busted > .5 ? 'bad' : 'warn' }); if (busted >= 1) m.fail('Duggan noticed the horse moving. It took her a while.', 'duggan');
        if (crullers <= 0 && m.gap(horse, m.v.bay) > 5 && !horse.busy && (dry += dt) > 2) { dry = 0; spare++; crullers = 6; m.chat([['fitzy', ['Found six more. They were in my pants. Don\'t make it weird.', 'Six more. These ones are Nana\'s. Run.', 'Six more. They\'re from Tuesday. He\'s a horse.'][(spare - 1) % 3]]]); m.goal('Lead Biscuit to Nana\'s spot', '6 crullers left. Freeze when Duggan looks.'); }
      });
      await m.until(() => m.gap(horse, m.v.bay) < 5, { kind: 'lead', thing: horse, to: m.v.bay, press: drop }); m.meter('dug', null); m.style = { score: spare ? 0 : clamp((crullers + 4) / 10, 0, 1), label: 'Crullers left', text: String(max(0, crullers)) };
      m.v.parked = true;
    },
    async m => {
      const { S } = m.cut, y = m.v.yaw, b = m.v.bay; m.free(m.has('horse'), m.has('dug'), m.has('cone2')); ['horse', 'dug', 'cone2'].forEach(m.drop);
      const horse = m.get('h2', () => m.actor('horse', b, y, { exact: true })), dug = m.get('d2', () => m.actor('duggan', m.off({ spot: b, yaw: y }, -2.4, 2.2))), dot = m.get('dot', () => m.actor('dot', m.off({ spot: b, yaw: y }, 2.6, 1.6))); dug.face(horse.spot); dot.face(dug.spot);
      const hat = m.prop('cone', b, { yaw: y, y: 2.25, scale: .8 }); hat.move(m.off({ spot: b, yaw: y }, 0, 1.55), y);
      await m.scene({ at: b, yaw: y }, [
        { from: [-4.5, 1.1, 5.5], to: [-3.4, 1.6, 4.4], look: { on: horse, u: 1.6 }, fov: 42, t: 2.4, music: 'comedy', say: ['duggan', 'Is that my HORSE?'] },
        S.close(dot, { side: -1, t: 1.8, say: ['dot', 'That\'s a Honda.'] }), S.close(dug, { t: 2.4, act: () => m.act(dug, 'talk'), say: ['duggan', 'It\'s got a tail. It\'s wearing my hat box.'] }),
        S.close(dot, { side: 1, d: 1.3, t: 2, say: ['dot', 'It\'s an old Honda.'] }), S.two(dug, dot, { t: 3, side: -1, act: () => m.act(dug, 'shrug'), say: ['duggan', 'It\'s... twelve inches from the curb. It\'s parked legally. Son of a bitch.'] }),
        S.close(dot, { side: -1, d: 1.35, t: 2.2, say: ['dot', 'Then it stays. And so do I.'] }),
      ]);
    },
  ],
};

const dunked = {
  id: 'dunked', title: 'Dunked', by: 'fitzy', icon: 'food', after: ['saver'], at: JOE, pitch: 'Forty large regulars. No lids. Hockey moms.', par: [210, 320], clean: [5, 12], pay: 1500, hard: 0.95, moral: 'Maureen gave you four stars. It is her highest ever.',
  unlock: { id: 'zamkey', text: 'Maureen slipped you a key. It says "ZAMBONI" on it.' },
  stages: [
    async m => {
      const { S } = m.cut, j = JOE(m), r = m.road(j); m.v.start = r; const joe = m.get('joe', () => m.actor('joe', m.open(j, .4))), f = m.get('f', () => m.actor('fitzy', m.off({ spot: j }, 1.4, -.4))); joe.face(f.spot); f.face(joe.spot);
      const cups = [0, 1, 2].map(i => m.prop('urn', m.off({ spot: joe.spot }, -1.7 - i * .5, .2))); void cups; m.dark('day');
      await m.scene({ at: joe.spot, yaw: joe.yaw }, [
        { from: [2.4, 1.5, 3.6], to: [1.6, 1.5, 2.8], look: { on: joe, u: 1.4 }, fov: 40, t: 2.6, music: 'comedy', act: () => m.act(joe, 'talk'), say: ['joe', 'Forty larges. Steriti rink. Six minutes.'] },
        S.close(f, { t: 2, say: ['fitzy', 'Where\'s the lids, Joe?'] }), S.close(joe, { side: -1, t: 2.2, act: () => m.act(joe, 'shrug'), say: ['joe', 'Lids are for people who drive like shit.'] }),
        S.close(joe, { d: 1.3, t: 3, say: ['joe', 'And watch for them Drip & Grin pricks. They\'ll draw a leaf in your coffee and key your car.'] }),
        S.close(f, { side: -1, t: 1.6, say: ['fitzy', 'Since when is there a Drip & Grin?'] }), S.close(joe, { side: 1, t: 3.6, say: ['joe', 'Since Chip doubled my rent and opened one across the street. I lose the rink, I\'m done. Thirty years, and I\'m done.'] }),
      ]);
      m.free(joe, f); ['joe', 'f'].forEach(m.drop); await m.hold(m.mount(TRUCK)); await m.hold(m.drive(r.spot, r.yaw));
    },
    async m => {
      const G = m.game; m.music('chase'); let left = 1, slung = 0, rest = 0, wave = 4; const vans = [], show = () => m.meter('coffee', { label: 'Coffee', value: left, text: Math.round(left * 40) + ' cups', tone: left < .4 ? 'bad' : 'gold' }); show();
      const spill = (n, dir) => { left = max(0, left - n); const y = G.me.yaw; m.props.toss('paper', 1, { x: G.me.x, y: G.ground(G.me.x, G.me.z) + 2, z: G.me.z }, { v: 4, up: 3 }); const s = m.behind(-1, dir * 3); const p = m.pool(s, { colour: '#4a2810', r: 1.1 + random(), opacity: .85 }); G.after(9, () => p.free()); m.sfx('splash', { vol: .4 }); void y; };
      m.onBump = v => { spill((.015 + min(.035, v * .004)) * m.ease, random() < .5 ? 1 : -1); m.bark('fitzy', ['That was four larges, you animal!', 'I\'m wearing it. I\'m WEARING the coffee.', 'It\'s in my shoe. It\'s warm. I hate that I like it.'], 4); };
      m.chat([['fitzy', 'Easy on the corners! I got hot coffee in my fuckin\' lap!'], ['fitzy', 'Drip & Grin van! Swing it HARD when they\'re beside us!']], .8);
      const goal = m.road(ne(-147, 4)).spot, c = m.clock(260, 'Puck drops in', 'Forty hockey moms. No coffee. We do not speak of what happened.', 'cop');
      m.each(dt => {
        const car = G.session?.car; if (!car || !m.me.car) return; rest -= dt; const g = abs(car.gLat || 0), hard = max(0, g - .55) * .055 + max(0, abs(car.gLong || 0) - .62) * .03; if (hard > 0 && rest <= 0) { left = max(0, left - hard * dt * 1.5 * m.ease); show(); }
        if (g > .5 && rest <= 0) for (const v of vans) if (v.on && m.far(v.c) < 11) { rest = 1.4; v.on = false; slung++; v.c.stop?.(); spill(.035, Math.sign(car.gLat) || 1); m.sfx('crash', { at: v.c.spot }); G.mods.ui?.flash?.('#5b2f12'); m.chat([['fitzy', pick(['SPLASHDOWN! That\'s a hot regular to the windshield!', 'He\'s got cream AND sugar on him! Beautiful!', 'He can\'t see! He can\'t see and he\'s AWAKE!'])]]); G.after(8, () => v.c.free()); break; }
        if ((wave -= dt) < 0 && vans.filter(v => v.on).length < 2 && vans.length < 6 && abs(m.me.speed) > 4) { wave = 14; const v = m.car(['van', 'cargo', 'truck'], m.behind(26, 0), G.me.yaw, { paint: '#7ee0c2' }); v.chase({ aggression: .7 }); vans.push({ c: v, on: true }); if (vans.length > 1) m.bark('goon', ['Our beans are single origin, dickhead!', 'You call that a crema?', 'We\'re disrupting breakfast!'], 6); }
        show(); if (left <= 0) m.fail('You delivered forty damp cups and an apology.', 'fitzy');
      });
      m.v.coffee = () => left; await m.go(goal, { text: 'Get the coffee to the rink', sub: 'Smooth is fast. Hard swerves throw coffee.', r: 13, slow: 6, car: true, leash: 2, keep: m.markAt }); c.off();
      m.style = { score: clamp(left * 1.25, 0, 1), label: 'Cups delivered', text: `${Math.round(left * 40)} of 40` }; m.v.left = left; vans.forEach(v => v.c.free()); m.v.slung = slung;
    },
    async m => {
      const { S } = m.cut, a = m.road(ne(-147, 4)), mo = m.get('mo', () => m.actor('jogger2', m.open(m.off(a, a.width / 2 + 2, 2), .4))), kid = m.get('kid', () => m.actor('mack', m.off({ spot: mo.spot }, 1.3, 1.2))); mo.face(kid.spot); kid.face(mo.spot); const n = Math.round(m.v.left * 40);
      await m.scene({ at: mo.spot, yaw: m.yawTo(mo.spot, kid.spot) }, [
        { from: [2.6, 1.3, 3.8], to: [1.9, 1.5, 3], look: { on: mo, u: 1.45 }, fov: 40, t: 2.4, act: () => m.act(mo, 'point'), say: ['maureen', n >= 40 ? 'I ordered forty. You brought forty. What did you DO?' : `I ordered forty. I count ${n}. I count for a living, kid.`] },
        S.close(mo, { t: 2.6, act: () => m.act(mo, 'drink'), say: ['maureen', n > 24 ? 'Hot. Strong. Slightly on fire. Fine.' : 'My Kevin is in goal on HALF a coffee.'] }),
        S.two(mo, kid, { t: 2.8, act: () => m.act(mo, 'talk'), say: ['maureen', 'You drive like my ex-husband. Here. It\'s a key. Don\'t ask what for.'] }),
        S.close(mo, { side: -1, d: 1.3, t: 2, say: ['maureen', 'Okay, it\'s for the Zamboni.'] }),
        S.close(mo, { side: 1, t: 3.4, say: ['maureen', 'That Worthington rents our ice machine. For storage, he says. You go see what he\'s storing. And tell Joe he keeps the rink.'] }),
      ]);
    },
  ],
};

const LOW = bb(-905, -412);
const storrowed = {
  id: 'storrowed', title: 'Storrowed', by: 'fitzy', icon: 'car', after: ['saver'], at: bb(-179, -374), pitch: 'Chip\'s movers have a tall truck. Boston has a low bridge.', par: [150, 240], clean: [5, 12], pay: 2000, hard: 0.92, moral: 'The bridge remains undefeated since 1951.',
  unlock: { id: 'recliner', text: 'You keep the recliner. It keeps you, really.' },
  then: { id: 'after3', name: 'Fitzy', lines: [['fitzy', 'No couches, no showroom. He cancelled Saturday! Nana made me say it twice.'], ['fitzy', 'Chip\'s got a ship coming in. Four tons of oat milk. In OUR harbor.'], ['fitzy', 'I know a guy with costumes. Don\'t say no yet.']] },
  stages: [
    async m => {
      const { S } = m.cut, at = bb(-179, -379), y = -94 * D, truck = m.get('mover', () => mover(m, m.off({ spot: at, yaw: y }, 0, -17), y)), f = m.get('f', () => m.actor('fitzy', m.open(m.off({ spot: at, yaw: y }, 5.4, 1), .4))), g = m.get('g', () => m.actor('goon', m.open(m.off({ spot: at, yaw: y }, 5.6, -10), .4)));
      const chair = m.get('chair', () => m.prop('recliner', m.off({ spot: at, yaw: y }, 4.2, -.6), { yaw: y })); m.dark('day'); f.face(g.spot);
      await m.scene({ at, yaw: y }, [
        { from: [9, 2.4, 4], to: [7.6, 1.8, 2], look: { on: truck, u: 2 }, fov: 44, t: 2.8, music: 'comedy', say: ['fitzy', 'That truck\'s got all of Chip\'s showroom furniture. And it\'s twelve foot tall.'] },
        S.close(f, { side: 1, t: 3.6, say: ['fitzy', 'Saturday he\'s setting it up in Nana\'s building. People come in, sit on the couch, buy her kitchen.'] }),
        S.close(f, { t: 2.6, say: ['fitzy', 'Storrow Drive bridge is ten. I got thrown out of tenth grade and even I can do that one.'] }),
        { from: { on: chair, r: 1.8, u: 1, f: 2.6 }, to: { on: chair, r: 1.3, u: 1, f: 2 }, look: { on: chair, u: .6 }, fov: 36, t: 2.4, say: ['fitzy', 'So I borrowed his favourite recliner. It\'s going on YOUR roof.'] },
        S.close(g, { t: 2, act: () => m.act(g, 'point'), say: ['goon', 'HEY! That\'s the display model!'] }),
        S.close(f, { side: -1, d: 1.3, t: 1.8, say: ['fitzy', 'He\'s pissed! That\'s good! Go. GO!'] }),
      ]);
      m.free(f, g, chair); ['f', 'g', 'chair'].forEach(m.drop); await m.hold(m.drive(at, y));
    },
    async m => {
      const G = m.game, truck = m.get('mover', () => mover(m, m.behind(18), G.me.yaw)), roof = m.own(roofed(m, 'recliner', 1.62)); m.music('chase');
      const keep = [[-700, -343], [-900, -330], [-1040, -320], [-1084, -317], [-1072, -369], [-1050, -385], [-1000, -410], [-905, -412]].map(p => bb(...p)); void keep;
      truck.chase({ aggression: .45 }); let gone = 0, grip = 1, t = 0; const lines = ['Bring back the recliner! It\'s got LUMBAR!', 'I signed for that chair! I SIGNED!', 'Hey! HEY! It doesn\'t even match your car!', 'It reclines to a hundred and sixty degrees, you monster!'];
      m.meter('bait', { label: 'Bait on the hook', value: 1, tone: 'gold' }); m.chat([['fitzy', 'Not too fast, he\'ll quit! Not too slow, he\'ll catch us!']]);
      m.onBump = () => { grip -= .08; }; m.each(dt => {
        const d = m.far(truck); gone = clamp(gone + (d > 75 ? dt / 9 : -dt / 5), 0, 1); if (d < 6.5 && abs(m.me.speed) < 5) grip -= dt * .12; m.meter('bait', { label: d > 75 ? 'He\'s giving up! Slow down!' : 'Bait on the hook', value: 1 - gone, tone: d > 75 ? 'bad' : 'gold' });
        if ((t += dt) > 1) { t = 0; if (d < 45) m.bark('goon', lines, 9); if (d > 140) { m.free(truck); m.drop('mover'); } } if (gone >= 1) m.fail('The movers went for lunch. The bridge is still hungry.', 'fitzy'); if (grip <= 0) m.fail('He got the recliner. He\'s sitting in it. He looks happy.', 'goon'); void roof;
      });
      const via = async (s, text, sub) => m.go(s, { text, sub, r: 17, car: true, leash: 1.5 });
      await via(bb(-1040, -320), 'Lure the truck down Beacon Street', 'Keep the recliner just out of reach'); m.chat([['fitzy', 'Right here! Follow the signs that say CARS ONLY. Those ones. Yes.']]);
      await via(bb(-1050, -386), 'Turn onto Storrow Drive', 'CARS ONLY. That\'s the point.'); m.chat([['goon', 'Hey Dave, what\'s "CARS ONLY" mean?'], ['goon', 'Means it\'s fancy. Keep going.']]);
      await via(bb(-868, -414), 'Go under the low bridge', 'You\'ll fit. He won\'t.');
    },
    async m => {
      const { S } = m.cut, G = m.game, dir = 1.54, b = { spot: LOW, yaw: dir }; m.free(m.has('mover')); m.drop('mover'); let n = 0;
      const send = back => mover(m, m.off(b, 0, -back), dir, ['#f4f4f0', '#ff8a3c', '#59b8e8', '#f2d13c'][n++ % 4]);
      const smash = (t, big) => { t.stop?.(); t.peel?.(); t.hurt?.(.5); const p = m.here(m.off(b, 0, -5)); m.sfx('crash', { at: LOW }); m.sfx('boom', { at: LOW, vol: .6 }); m.cut.shake(big ? 1 : .7); const from = { x: p.x, y: G.ground(p.x, p.z) + 3.4, z: p.z }, d = [-sin(p.turn + dir) * .8, cos(p.turn + dir) * .8]; m.props.toss('couch', big ? 5 : 2, from, { v: 7, up: 6, dir: d, life: 14 }); m.props.toss('recliner', 3, from, { v: 7, up: 7, dir: d, life: 14 }); m.props.toss('crate', 4, from, { v: 7, up: 6, dir: d, life: 14 }); };
      const one = m.get('one', () => send(48)), two = m.get('two', () => send(80)), three = m.get('three', () => send(108)), f = m.get('f', () => m.actor('fitzy', m.open(m.off(b, 5, 15), .4))), c = m.get('c', () => m.actor('duggan', m.open(m.off(b, 6.4, 15.6), .4))); f.face(LOW); c.face(LOW);
      const hit = (t, big) => m.until(() => m.gap(t, m.off(b, 0, -5)) < 6.5 || m.gap(t, LOW) < 7, null).then(() => smash(t, big)).catch(() => {});
      await m.scene({ at: LOW, yaw: dir }, [
        { from: [4.6, 1.2, 13], to: [4, 1.5, 10], look: [0, 2.4, -6], fov: 48, t: 4.6, music: null, act: () => { one.follow(m.off(b, 0, 6), { speed: 13 }); hit(one, true); }, say: ['goon', 'We\'re gonna fit, Dave. We\'re gonna fit. We\'re gonna'] },
        S.close(f, { side: -1, t: 1.6, music: 'comedy', act: () => m.act(f, 'cheer'), say: ['fitzy', 'STORROWED!'] }),
        { from: [-4, 1.7, 14], to: [-3.4, 1.9, 12], look: [0, 1.8, -12], fov: 46, t: 4.2, act: () => { two.follow(m.off(b, 0, -14), { speed: 14 }); m.until(() => m.gap(two, one) < 10, null).then(() => smash(two)).catch(() => {}); }, say: ['goon', 'It\'s okay, Dave. We\'ll go around.'] },
        { from: [4.5, 1.5, 18], to: [3.2, 1.9, 21], look: [0, 1.4, -14], fov: 46, t: 3.4, act: () => { three.follow(m.off(b, 0, -26), { speed: 15 }); m.until(() => m.gap(three, two) < 11, null).then(() => smash(three)).catch(() => {}); }, say: ['duggan', 'Third one today. And they say WOMEN can\'t drive.'] },
        S.two(f, c, { t: 2.6, side: -1, say: ['duggan', 'You two know a goddamn thing about this?'] }), S.close(f, { t: 2.2, act: () => m.act(f, 'shrug'), say: ['fitzy', 'Never seen that bridge before in my life, Sarge.'] }),
      ]);
    },
  ],
};

let boxed = null;
function crateOf(G) {
  if (boxed) return boxed; const { T } = G, c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d');
  g.fillStyle = '#f3eee2'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#ff9fb4'; g.fillRect(0, 226, 512, 46); g.fillStyle = '#27406b'; g.textAlign = 'center'; g.font = '700 58px Georgia, serif'; g.fillText('Worthington', 256, 96); g.font = '700 40px Georgia, serif'; g.fillText('MOVING', 256, 146); g.font = 'italic 34px Georgia, serif'; g.fillText('We move you. Out.', 256, 200); g.font = '700 26px Georgia, serif'; g.fillText('CLEARANCE: PROBABLY', 256, 260);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; const plain = new T.MeshStandardMaterial({ color: '#e9e3d5', roughness: .7 }), sign = new T.MeshStandardMaterial({ map, roughness: .7 });
  const geo = new T.BoxGeometry(2.25, 2.5, 4.1); return boxed = { geo, mats: [sign, sign, plain, plain, plain, plain] };
}
function tall(m, car) {
  const G = m.game, { geo, mats } = crateOf(G), o = new G.T.Mesh(geo, mats); o.name = 'Story box'; o.castShadow = true; G.scene.add(o); G.light?.wire?.(o); let k = 0, off = 0;
  const stop = m.each(dt => { if (off) k = min(1, k + dt * 1.7); const p = m.here(car), y = p.turn + (car.yaw || 0), back = .75 + k * 2.6; o.position.set(p.x - sin(y) * back, G.ground(p.x, p.z) + 2.75 - k * k * 1.55, p.z + cos(y) * back); o.rotation.set(k * .32, -y, 0, 'YXZ'); o.scale.set(1 + k * .12, 1 - .62 * k, 1); });
  const free = car.free?.bind(car); if (free) car.free = () => { stop(); o.removeFromParent(); free(); }; m.own({ free() { stop(); o.removeFromParent(); } }); car.peel = () => { off = 1; }; return car;
}
const mover = (m, spot, yaw, paint = '#f4f4f0') => tall(m, m.car(['van'], spot, yaw, { paint }));

export function roofed(m, name, up) {
  const G = m.game, o = m.props.mesh(name); G.scene.add(o); let hop = 0; const off = m.each(dt => { const y = G.me.yaw, wob = min(1, abs(G.session?.car?.gLat || 0)); hop += dt * 9; o.visible = G.me.car; o.position.set(G.me.x - sin(y) * .2, G.ground(G.me.x, G.me.z) + up + abs(sin(hop)) * .05 * wob, G.me.z + cos(y) * .2); o.rotation.set(0, -y, -(G.session?.car?.gLat || 0) * .16); });
  return { mesh: o, free() { off(); o.removeFromParent(); } };
}

export const ONE = [prologue, saver, dunked, storrowed];

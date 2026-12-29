import './northend-cast.js';
import { createHouse } from './story-house.js';
import { clamp } from './story-kit.js';
import { MIKES, MODERN, SIGARI, GIACOMOS } from '../inside/northend-spots.js';

const { PI, hypot, abs, min, max, random, sin, cos } = Math;
const ne = (x, z) => ({ k: 'northend', x, z }), cv = (x, z) => ({ k: 'civic', x, z });
const B = -SIGARI.drop;

const toys = async m => { const P = await m.hold(import('./northend-play.js').then(q => q.play(m.game))); P.stock(m); return P; };
const door = (m, id) => {
  const p = m.game.host.inside.PLACES.find(q => q.id === id), c = cos(p.turn), s = sin(p.turn);
  return { yaw: p.turn, at: (x, z) => ({ k: p.home, x: p.x + x * c - z * s, z: p.z + x * s + z * c }) };
};
async function inner(m, id, nodes, x, z, yaw, why, level = 0) {
  const h = createHouse(m, id, { nodes, level }); if (m.again || !h.on) await h.stand(x, z, yaw); h.lock(why); return h;
}
async function outside(m, id, x = 0, z = 2, yaw = PI) {
  const I = m.game.host.inside, d = door(m, id); m.indoors(null);
  if (I.on) { m.sfx('door'); I.leave('street'); await m.until(() => !I.on && !I.busy); }
  if (!m.again || !m.me.car) await m.hold(m.walk(d.at(x, z), yaw + d.yaw)); return d;
}
const goHome = id => m => { m.indoors(null); const I = m.game.host.inside; if (I.place?.id === id) I.leave('street'); };
function clearFolk(m, test) {
  const C = m.game.host.inside.crowd, list = C.folk, gone = list.filter(a => a.pin && test(a.pin));
  for (const a of gone) { list.splice(list.indexOf(a), 1); if (a.hat) a.hat.visible = false; }
  return m.own({ free() { if (C.folk === list) list.push(...gone.splice(0)); } });
}
const chef = (n, o) => ({ from: { on: n, r: 1.3, u: 1.6, f: .32 }, to: { on: n, r: 1.12, u: 1.58, f: .3 }, look: { on: n, u: 1.4 }, fov: 38, ...o });
const ghost = (h, x, z, yaw) => ({ spot: h.at(x, z), yaw: yaw + h.turn });
const keepFlag = (m, name) => { m.flags[name] = 1; m.game.dirty(); };

const LINE = [{ like: 'local', fig: 'm6', top: 0x3b6ea0 }, { like: 'student', fig: 'f4', top: 0x2f7a5a }, { like: 'tourist', fig: 'm2', top: 0xc78a2a }, { like: 'local', fig: 'm1', top: 0x5a4a8a }, { like: 'student', fig: 'f2', top: 0xa33a4a }];
const SHOP = [[.6, -1.4], [0, -2.6], [0, -4], [0, -5.4], [0, -6.8]];

const holy = {
  id: 'holycannoli', title: 'Holy Cannoli', by: 'dot', icon: 'food', after: ['saver'], at: m => door(m, 'mikes').at(-1.6, 2.4), pitch: 'Two bakeries, two witnesses, one box of pastry that ended a wedding.', par: [330, 480], clean: [8, 18], pay: 1500, hard: 0.92,
  moral: 'The judge can see Nana on January ninth. The wrecking ball is booked for the 24th.',
  unlock: { id: 'cannoli', text: 'You skip the line at both bakeries now. One free cannoli a day at each.' }, end: goHome('nana'),
  stages: [
    async m => {
      const { S } = m.cut, d = await outside(m, 'mikes', -1.6, 2.3), dot = m.get('dot', () => m.actor('dot', d.at(-2.3, 1.7), d.yaw + PI / 2)), k = m.get('k', () => m.actor('mack', d.at(-.9, 1.7), d.yaw - PI / 2)); dot.face(k.spot); k.face(dot.spot);
      await m.scene({ at: d.at(-1.6, 1.7), yaw: d.yaw + PI }, [
        S.two(dot, k, { t: 3, music: 'comedy', act: () => m.act(dot, 'talk'), say: ['dot', 'In 1971 Chip\'s grandfather sat in my kitchen and said I could stay as long as I wanted.'] }),
        S.close(k, { t: 1.5, say: ['mack', 'Did he write it down?'] }), S.close(dot, { side: -1, t: 1.5, say: ['dot', 'He was eating.'] }),
        S.close(dot, { t: 3, act: () => m.act(dot, 'talk'), say: ['dot', 'But two people heard him. Gus and Carla. I need them both at my table today, with a pen.'] }),
        S.close(k, { side: -1, t: 1.5, say: ['mack', 'So call them.'] }),
        S.close(dot, { t: 3.2, say: ['dot', 'They were engaged. In 1988 he brought her mother a box from the wrong bakery. They haven\'t shared a room since.'] }),
        S.close(k, { t: 1.6, say: ['mack', 'Over a box?'] }), S.close(dot, { side: -1, d: 1.4, t: 1.6, say: ['dot', 'It was Easter.'] }),
        S.two(dot, k, { side: -1, t: 3, act: () => m.act(dot, 'point'), say: ['dot', 'Gus comes if I\'m serving Mike\'s. Carla comes if I\'m serving Modern. Neither one knows about the other.'] }),
        S.close(k, { t: 1.7, say: ['mack', 'So I get both. How many?'] }), S.close(dot, { t: 3.2, say: ['dot', 'Eight from Modern. Five boxes from in there. Four of those are for the notary. He won\'t take money, he\'s very honest.'] }),
      ], { face: d.yaw }); m.free(dot, k); m.drop('dot'); m.drop('k');
    },
    async m => {
      const h = await inner(m, 'mikes', SHOP, .1, -1.15, 0, 'You walked out. Somebody has your spot in line. They\'re telling people about it.'), P = await toys(m), Q = MIKES.queue; clearFolk(m, p => p.id === 'queue' || p.id === 'line'); m.music('comedy');
      const line = LINE.map((w, i) => h.actor(w, ...Q[i], 0)); let cut = 0, cutter = null, step = 0, t = 3.2, gap = 0;
      const mine = () => Q[line.length], room = p => hypot(h.mine()[0] - p[0], h.mine()[1] - p[1]);
      m.goal('Hold your place in line', 'Step up when it moves. Nobody gets in front of you.');
      const spot = { get spot() { return h.at(...mine()); } }; m.mark(spot, { r: .8, route: false });
      const yell = m.button('hey', { label: 'Hey! Line!', icon: 'person', cool: .6, when: () => !!cutter, run: () => { const a = cutter; if (!a) return; cutter = null; m.sfx('horn', { vol: .15, rate: 1.6 }); m.act(a, 'cower'); m.bark('inline', ['I thought this was the line for the bathroom!', 'My friend is up there! ...I could make a friend up there!', 'I\'m from Connecticut! We don\'t have lines!'], 1); m.game.after(.8, () => { if (!a.freed) a.to(h.at(2.4, -1.6), { speed: 2.4 }).then(() => m.free(a)); }); } });
      const send = () => { const p = mine(), side = step % 2 ? 1 : -1; cutter = h.actor({ like: side > 0 ? 'jogger' : 'tourist', fig: side > 0 ? 'm4' : 'f1' }, clamp(p[0] + side * 2.1, -2.3, 2.6), p[1] - .1, side > 0 ? -PI / 2 : PI / 2, { solid: false }); const a = cutter; m.act(a, 'phone'); m.game.after(1.1, () => { if (a.freed || cutter !== a) return; a.play('idle'); a.to(h.at(...p), { speed: .95 / Math.max(.6, 1 / m.ease), stop: .25, through: true }); }); };
      m.each(dt => {
        if (m.cut.on) return; const at = mine();
        if (cutter) { const p = h.room(cutter), near = hypot(p[0] - at[0], p[1] - at[1]); if (near < .5) { const a = cutter; cutter = null; if (room(at) < .7) { m.act(a, 'shrug'); m.game.after(.7, () => { if (!a.freed) a.to(h.at(2.4, -1.6), { speed: 1.6 }).then(() => m.free(a)); }); } else { cut++; line.push(a); m.sfx('fail', { vol: .4 }); m.bark('inline2', ['You let them in? I would have let ME in!', 'That\'s one ahead of all of us. Thank you so much.'], 1); if (cut >= 3) m.fail('Three people got in front of you. The line has lost respect for you.', 'rosalba'); } } return; }
        if ((t -= dt) > 0) return; if (!line.length) return;
        const first = line.shift(); m.sfx('coin', { vol: .3 }); first.to(h.at(-2.2, -5), { speed: 1.5, through: true }).then(() => first.to(h.at(-1.9, -1.2), { speed: 1.5, through: true })).then(() => m.free(first)); line.forEach((a, i) => m.game.after(.15 + i * .18, () => { if (!a.freed) a.to(h.at(...Q[i]), { speed: 1.1, stop: .1, through: true }); }));
        step++; t = 4.4; if (step > 1 && line.length) send(); if (step === 2) m.bark('rosalba', ['Next! Know what you want! Next!'], 1);
      });
      await m.until(() => { if (!line.length && !cutter && room(Q[0]) < .85) return true; }, { kind: 'use', inside: true, get spot() { return h.at(...mine()); }, press: () => { if (cutter) yell.press(); } }); yell.off(); m.unmark();
      m.v.cut = cut; await m.talk([['rosalba', 'What do you want?'], ['mack', 'Five boxes. It\'s for Nana Dot.'], ['rosalba', 'Dot? Then we tie them right. Put your finger on the knot when I say. Not before. Not after.']]);
      const stack = []; let tied = 0, loose = 0, v = 0, seen = 0, rest = .5; const close = m.own(P.sit([-.12, 1.74, -7.62], .02, { stay: true })), pad = m.own(P.pad('Finger!')); m.game.state.pitch = -.5; const next = () => { const b = P.model('pastrybox'); b.position.copy(P.world(-.25, 1.215 + stack.length * .108, -8.3)); b.rotation.y = m.game.host.inside.on.place.turn * -1; m.game.scene.add(b); stack.push(b); }; const pile = m.own({ free() { stack.forEach(b => m.game.scene.remove(b)); } }); next(); seen = pad.taps;
      m.goal('Hold the knot', 'Tap when the string is tight. A loose box wobbles all the way there.');
      const knot = good => { good ? (m.sfx('tick', { rate: 1.6 }), m.bark('rosalba', ['Good finger.', 'Look at that. That\'s a bow.', 'You could work here. Don\'t.'], 2.5)) : (loose++, m.sfx('fart', { vol: .25, rate: 1.5 }), m.bark('rosalba', ['That\'s loose. That\'ll walk around on you.', 'Too early. The string has feelings.'], 2)); tied++; v = 0; rest = .45; if (tied < 5) next(); };
      m.each(dt => { if (tied >= 5) return; if ((rest -= dt) > 0) { seen = pad.taps; return; } v += dt * (.62 + tied * .09) * (.7 + .3 * m.ease); m.meter('knot', { label: v > .72 && v < .96 ? 'NOW' : 'String', value: min(1, v), tone: v > .72 && v < .96 ? 'good' : 'warn' }); if (pad.taps !== seen) { seen = pad.taps; knot(v > .7 && v < .98); } else if (v > 1.12) knot(false); });
      await m.until(() => tied >= 5, { kind: 'press', press: () => { if (tied < 5) knot(true); } }); pad.free(); m.meter('knot', null); m.v.loose = loose; m.v.boxes = 5; await m.talk([[ 'rosalba', loose ? 'Some of those are tied and some of those are a rumor. Walk slow.' : 'Five boxes, five knots. Walk like you\'re carrying a baby you like.' ]]); m.free(pile, close);
    },
    async m => {
      const d = await outside(m, 'mikes', .1, 1.8), P = await toys(m), to = door(m, 'modern').at(.9, 2), have = m.v.boxes = 5; m.music('comedy');
      const tow = m.own(P.tower(have, { loose: m.v.loose || 0, ease: m.ease, onShaky: () => m.bark('mack', ['Easy. Easy, you son of a bitch.', 'Okay, okay, okay, okay.', 'Lean with it. Not that much.'], 5), onDrop: n => { m.v.boxes = n; m.bark('passer', n > 3 ? ['Oh no. Oh, that was a full one.', 'Is anybody going to eat that?'] : ['Somebody help them! Not me, I\'m eating.'], 1); if (n < 3) m.fail('You dropped three boxes on Hanover Street. The pigeons are writing you a letter.', 'dot'); } })); void d;
      let hint = 0; m.each(dt => { m.meter('tower', { label: tow.count + ' boxes', value: clamp(.5 + tow.lean / .6, 0, 1), tone: abs(tow.lean) > .17 ? 'bad' : 'good' }); for (const a of m.game.life?.people?.all || []) if (!a.body && hypot(a.x - m.me.x, a.z - m.me.z) < .62) { if ((hint -= dt) < 0) { hint = 1.2; tow.shove((random() - .5) * .5); m.bark('passer', ['Sorry! Is that Mike\'s? Is that ALL Mike\'s?', 'Watch the boxes!'], 6); } } });
      m.chat([['dot', 'I can see you from the corner. Slow down. If it leans, step under it.']]);
      await m.go(to, { text: 'Carry the boxes to Modern', sub: 'Walk slowly. Step toward the side it leans to.', r: 3, foot: true }); m.v.boxes = tow.count; m.meter('tower', null); tow.free();
    },
    async m => {
      const h = await inner(m, 'modern', [[.9, -1.2], [.4, -2.6], [-.5, -4.1], [.6, -5]], MODERN.till[0] + .1, MODERN.till[1], -PI / 2, 'You left with nothing. Silvio is still holding the shell.'), P = await toys(m), S = m.game.scene; m.music('comedy'); if (!h.on) await m.wait(.2);
      { const p = h.at(MODERN.till[0] + .1, MODERN.till[1]); Object.assign(m.game.state, { x: p.x, z: p.z, yaw: -PI / 2 + h.turn, pitch: -.32 }); }
      await m.talk([['silvio', 'Those are Mike\'s boxes. You walked in here with Mike\'s boxes.'], ['mack', 'They\'re for Nana Dot. So are eight of yours.'], ['silvio', 'Both? What is she doing, a peace treaty?'], ['mack', 'Kind of. It\'s for Gus and Carla.'], ['silvio', 'Oh, thank God. Here, take the bag. Squeeze till it\'s full, and let go before it isn\'t.']]);
      const N = 8, row = Array.from({ length: N }, (_, i) => { const s = P.model('shell'), c = [-1, 1].map(() => { const q = new m.game.T.Mesh(new m.game.T.SphereGeometry(.02, 10, 8), new m.game.T.MeshStandardMaterial({ color: 0xfdf8ec, roughness: .55 })); q.userData.indoors = true; q.scale.setScalar(.01); return q; }); S.add(s, ...c); return { s, c, x: -1.98, z: -4.36 + (i - 3.5) * .085 }; }), turn = h.turn;
      const put = (r, i, on) => { const y = 1.4 + (on ? .03 : 0), x = r.x + (on ? .11 : 0); r.s.position.copy(P.world(x, y, r.z)); r.s.rotation.y = -turn + PI / 2; r.c.forEach((q, j) => q.position.copy(P.world(x + (j ? .058 : -.058), y, r.z))); }; row.forEach((r, i) => put(r, i, i === 0));
      const shells = m.own({ free() { for (const r of row) { S.remove(r.s, ...r.c); r.c.forEach(q => { q.geometry.dispose(); q.material.dispose(); }); } } });
      const close = m.own(P.sit([-1.42, 1.83, -4.36], -PI / 2, { stay: true })); m.game.state.pitch = -.62; const bag = m.own(P.hold('pipingbag')); bag.near = true; const pad = m.own(P.pad('Squeeze')); let i = 0, v = 0, was = false, burst = 0, rest = 0; m.goal('Fill eight shells', 'Hold to squeeze. Let go in the green.');
      const show = r => r.c.forEach(q => q.scale.setScalar(max(.01, .35 + v * .75))), finish = good => { const r = row[i]; if (good) { m.sfx('star', { vol: .3, rate: 1.3 + i * .06 }); v = .95; show(r); put(r, i, false); i++; m.bark('silvio', ['That\'s the one. That\'s a cannoli.', 'Both ends. You\'re a decent person.', 'See? You didn\'t rush her.'], 4); if (i < N) put(row[i], i, true); } else { burst++; m.sfx('splash', { vol: .4 }); r.c.forEach(q => q.scale.setScalar(.01)); m.bark('silvio', ['You killed it.', 'That\'s okay. That one\'s mine. I eat the dead ones.', 'It\'s ricotta, not a fire.'], 1.5); if (burst > 4) m.fail('Five shells dead. Silvio has asked for a minute alone.', 'silvio'); } v = 0; was = false; rest = .35; };
      m.each(dt => { if (i >= N) return; if ((rest -= dt) > 0) return; const down = pad.down; if (down) { v += dt * (.62 + i * .05) * (.75 + .25 * m.ease); show(row[i]); } m.meter('fill', { label: v > .78 && v < 1 ? 'LET GO' : `Shell ${i + 1} of ${N}`, value: min(1, v), tone: v > .78 && v < 1 ? 'good' : 'warn' }); if (v > 1.06) finish(false); else if (was && !down && v > .74) finish(true); else if (was && !down && v > .15) m.bark('silvio', ['That\'s a hollow promise. More.', 'Keep going. She\'s still empty.'], 2.5); was = down; });
      await m.until(() => i >= N, { kind: 'press', press: () => { if (i < N) finish(true); } }); pad.free(); bag.free(); m.meter('fill', null); m.v.burst = burst; m.style = { score: clamp(1 - burst * .12 - (5 - (m.v.boxes || 5)) * .2 - (m.v.loose || 0) * .06, 0, 1), label: 'Boxes that made it', text: `${m.v.boxes || 5} of 5` };
      await m.talk([['silvio', 'Tell Carla I said hi. Tell Gus I said it was Easter.']]); m.free(shells, close);
    },
    async m => {
      if (!m.again || !m.me.car) { await outside(m, 'modern', .9, 2); await m.hold(m.mount(['glazed', 'southie-smidge'])); const r = m.road(door(m, 'modern').at(.9, 6)), l = m.lane(r.spot, r.yaw); await m.hold(m.drive(l.spot, l.yaw)); } m.indoors(null); m.music('comedy');
      m.onBump = v => { if (v > 5) m.bark('mack', ['Fuck. I killed it.', 'It\'s fine. They\'re stackable.'], 5); };
      m.chat([['dot', 'Gus is here. Carla\'s here. They\'re in my hallway looking at different walls.'], ['mack', 'Did you tell them why?'], ['dot', 'I told them there was dessert.']]);
      await m.go(m.road(door(m, 'nana').at(0, 3)).spot, { text: 'Drive to Nana\'s', sub: 'Hull Street. Mind the pastry.', r: 11, slow: 5, car: true, leash: 2, keep: m.markAt });
    },
    async m => {
      const { S } = m.cut, h = await inner(m, 'nana', [[0, -1.2], [-1, -2], [1.8, -2], [1.8, -5], [-.6, -5.2]], .3, -1.35, 0, 'You left them alone together. There is lasagna on the ceiling.'), P = await toys(m), sc = m.game.scene; clearFolk(m, p => p.id === 'dot');
      const dot = m.get('dot5', () => h.actor('dot', .35, -4.75, PI)), gus = m.get('gus', () => h.actor({ like: 'local', name: 'Gus', fig: 'm3', hair: 0x4a4640, top: 0x6a5a4a, low: 0x26303f }, -.78, -2.75, PI * .7)), car = m.get('carla', () => h.actor({ like: 'local', name: 'Carla', fig: 'f3', top: 0x8a2741, low: 0x26303f }, 1.48, -2.75, -PI * .7)), base = { at: h.at(.35, -3.3), yaw: h.turn };
      gus.face(car.spot); car.face(dot.spot); m.music('tension');
      await m.scene(base, [
        S.two(gus, car, { side: -1, d: 2.1, t: 2, say: ['gus', 'You didn\'t say she\'d be here.'] }), S.close(dot, { t: 1.8, act: () => m.act(dot, 'talk'), say: ['dot', 'You didn\'t ask. Sit.'] }),
        S.close(car, { d: 1.4, t: 1.8, say: ['carla', 'He\'s wearing the same jacket.'] }), S.close(gus, { d: 1.4, side: -1, t: 1.6, say: ['gus', 'It\'s a good jacket.'] }),
        S.close(dot, { side: -1, t: 2.6, act: () => m.act(dot, 'point'), say: ['dot', '1971. Old Worthington, that chair right there. What did he say to me?'] }),
        S.close(gus, { d: 1.4, t: 2.4, say: ['gus', 'I\'ll say it on paper. When I know whose cannoli I\'m eating.'] }), S.close(car, { d: 1.4, side: -1, t: 2.4, say: ['carla', 'For once he\'s right. I\'m not signing over a stranger\'s pastry.'] }),
      ], { face: h.turn });
      const n = await m.choose('dot', 'One plate each, Mack, no names. Which bakery goes on it?', ['Mike\'s, for both of them', 'Modern, for both of them']), sweets = [-.05, .75].map(x => { const c = P.model('cannoli'); c.position.copy(P.world(x, .8, -2.98)); c.rotation.y = 1.2 - h.turn; sc.add(c); return c; }); m.own({ free() { sc.remove(...sweets); } }); gus.face(h.at(.35, -3.3)); car.face(h.at(.35, -3.3));
      await m.scene(base, [
        { from: [.1, 1.45, 1.75], to: [.05, 1.25, 1.2], look: [0, .82, .3], fov: 40, t: 2, music: 'comedy', free: true, act: () => m.sfx('tick', { rate: .6 }) },
        S.close(gus, { d: 1.4, t: 2.4, act: () => m.act(gus, 'drink'), say: ['gus', 'That\'s Mike\'s. I\'d know it in the dark.'] }), S.close(car, { d: 1.4, side: -1, t: 2.4, act: () => m.act(car, 'drink'), say: ['carla', 'That\'s Modern. Listen to that shell.'] }),
        S.close(gus, { d: 1.3, side: -1, t: 1.6, act: () => gus.face(car.spot), say: ['gus', 'Dot. Whose is it?'] }), S.close(dot, { t: 1.8, say: ['dot', 'Sign, and I\'ll tell you.'] }),
        S.close(car, { d: 1.4, t: 3.2, act: () => m.act(car, 'talk'), say: ['carla', 'He said, "Dorothy, you stay as long as you like." And then he asked for the recipe.'] }),
        S.close(gus, { d: 1.4, t: 2.6, act: () => m.act(gus, 'talk'), say: ['gus', 'He had sauce on his tie. I remember because nobody told him.'] }),
        { from: [.7, 1.5, 1.6], look: [0, .8, .2], fov: 40, t: 1.8, free: true, act: () => { m.sfx('tick'); m.game.after(.7, () => m.sfx('thump', { vol: .4 })); }, say: ['dot', 'There, and there. Press hard, it\'s three copies.'] },
        S.close(gus, { d: 1.3, t: 2.8, act: () => { gus.face(car.spot); car.face(gus.spot); }, say: ['gus', 'I\'ve been sorry about that box since 1988, Carla.'] }), S.close(car, { d: 1.3, side: -1, t: 2.6, say: ['carla', 'I know. You sat in a window for it. I walked by every day.'] }),
        S.two(gus, car, { d: 2.1, side: -1, t: 1.8, say: ['gus', 'So whose cannoli was it?'] }), S.close(dot, { d: 1.4, t: 2.2, say: ['dot', n ? 'It was one of yours. That\'s all you\'re getting.' : 'It was one of yours. That\'s all you\'re getting out of me.'] }),
        S.close(dot, { side: -1, t: 2.6, act: () => dot.face(m.mine()), say: ['dot', 'The judge can see me January ninth, Mack.'] }), S.close(dot, { d: 1.35, t: 3, say: ['dot', 'So all we have to do is still have a building on January ninth. Take a cannoli.'] }),
      ], { face: h.turn }); keepFlag(m, 'holy'); const shop = m.game.keep('shops', {}); shop.cannoli = min(6, (shop.cannoli || 0) + 2); m.sfx('cheer', { vol: .4 });
    },
  ],
};

const ASKS = [
  { ask: 'So. You\'re the person I should be talking to?', crack: 'Of course you are. You didn\'t even blink. I respect that.', side: ['rocco', 'Nobody\'s in charge. We vote.'] },
  { ask: 'And the, uh, two hundred and twelve. What happens to them after?', crack: 'No. Don\'t tell me. I don\'t want to know where they go.', side: ['richie', 'We fold them up. We stack them. We put them in the basement.'] },
  { ask: 'Has anybody ever tried to keep one from you?', crack: 'The harbor. Oh God. You looked at the harbor.', side: ['gene', 'One went in the harbor in \'94. We went in after it.'] },
  { ask: 'What if I just left the lock on? Hypothetically?', crack: 'It was hypothetical! I went to Dartmouth! We do hypotheticals!', side: ['rocco', 'Then people are going to have to stand. For a long Mass.'] },
  { ask: 'Is it money? I have money. What\'s the number?', crack: 'It\'s not a number. Okay. It\'s worse than a number.', side: ['richie', 'We don\'t want money. We want all of them back. We count.'] },
  { ask: 'What would it take for me to go home tonight?', crack: 'The key. It\'s the key. It was always the key.', side: ['gene', 'Home? You can go home whenever you want. You have a car.'] },
];
const CLUB = [[0, -6.2], [-.6, -8.2], [-.6, -10], [-.5, -11.4], [.6, -12.4]], CELLAR = m => m.road(ne(110, 130)), HALL = m => m.road(cv(243, -503));
const cigar = {
  id: 'closebut', title: 'Close, But No Cigar', by: 'fitzy', icon: 'star', after: ['teaparty'], at: m => door(m, 'sigari').at(1.5, 2.3), pitch: 'Fitzy met some connected guys. They have two hundred and twelve of something.', par: [330, 480], clean: [6, 14], pay: 3000, hard: 1.02,
  moral: 'They were chairs the whole time. Nobody lied to anybody.', unlock: { id: 'chair', text: 'You have your own leather chair now, and a cigar a day in it.' }, end: goHome('sigari'),
  stages: [
    async m => {
      const { S } = m.cut, d = await outside(m, 'sigari', 1.5, 2.3), f = m.get('f', () => m.actor('fitzy', d.at(.8, 1.7), d.yaw)), k = m.get('k', () => m.actor('mack', d.at(2.2, 1.7), d.yaw)); f.face(k.spot); k.face(f.spot);
      await m.scene({ at: d.at(1.5, 1.7), yaw: d.yaw + PI }, [
        S.two(f, k, { t: 2.6, music: 'heist', act: () => m.act(f, 'talk'), say: ['fitzy', 'Okay, don\'t look at the door. Six old Italian guys, one basement, no windows. They\'re connected.'] }), S.close(k, { t: 1.5, say: ['mack', 'Connected to what?'] }),
        S.close(f, { t: 2.2, act: () => m.act(f, 'shrug'), say: ['fitzy', 'I don\'t know! That\'s how connected they are!'] }),
        S.close(f, { side: -1, t: 3, say: ['fitzy', 'They got a problem with Chip, and they need somebody with a truck who doesn\'t ask questions.'] }),
        S.close(k, { side: -1, t: 1.6, say: ['mack', 'What did you tell them?'] }), S.close(f, { t: 2, say: ['fitzy', 'That you ask one. Tops.'] }),
        S.two(f, k, { side: -1, t: 2.6, say: ['mack', 'What\'s the problem with Chip?'] }), S.close(f, { d: 1.4, t: 1.6, act: () => m.act(f, 'point'), say: ['fitzy', 'See, that was it. That was your one.'] }),
      ], { face: d.yaw }); m.free(f, k); m.drop('f'); m.drop('k');
    },
    async m => {
      const { S } = m.cut, h = await inner(m, 'sigari', CLUB, 0, -6.4, 0, 'You left the room. Rocco has written that down.', B); m.music('heist');
      await h.walk([.2, -11.9], { r: 1.5, text: 'Talk to the men at the big table', sub: 'Downstairs, all the way back', icon: 'person' });
      const rocco = ghost(h, 2.95, -12.35, -PI / 2), richie = ghost(h, 1.38, -11.6, .64), gene = ghost(h, 1.34, -13.19, 2.5), low = { h: 1.24, d: 1.45 };
      await m.scene({ at: h.at(1.3, -12.4), yaw: h.turn + PI / 2 }, [
        S.close(rocco, { ...low, t: 3, say: ['rocco', 'There\'s two hundred and twelve of them, in a cellar on Charter Street. Worthington put a lock on it.'] }),
        S.close(richie, { ...low, t: 1.8, say: ['mack', 'Two hundred and twelve what?'] }), S.close(gene, { ...low, t: 1.8, say: ['gene', 'Folding chairs.'] }),
        S.close(rocco, { ...low, side: -1, t: 3.2, say: ['rocco', 'For the Christmas Eve supper at Saint Leonard\'s. He bought the building in October. He bought the lock the same day.'] }),
        S.close(richie, { ...low, side: -1, t: 2.8, say: ['richie', 'We sent a letter. We sent a second letter, with the nice stamp.'] }),
        S.close(rocco, { ...low, t: 3.2, say: ['rocco', 'So he\'s coming down here to look us in the eye. Somebody told him we\'re dangerous.'] }),
        S.close(gene, { ...low, side: -1, t: 2.4, say: ['gene', 'I can\'t do it. When I\'m nervous I cry, and then he\'ll cry.'] }),
        S.close(rocco, { ...low, d: 1.3, t: 3.6, say: ['rocco', 'You take the big chair, and a cigar. When he asks you something, smoke. Don\'t answer. A man like that can\'t stand a quiet room.'] }),
      ], { face: h.turn - PI / 2 });
      await h.use([-1.4, -12.1], 'Sit down', { r: 1.35, text: 'Take the leather chair', sub: 'Chip is on the stairs', icon: 'star' });
    },
    async m => {
      const { S } = m.cut, h = await inner(m, 'sigari', CLUB, -1.5, -12.1, PI / 2, 'You stood up in the middle of it. Chip took that as a no.', B), P = await toys(m); m.music('tension'); const chip = m.get('chip', () => h.actor('chip', -.25, -12.95, -PI / 2, { solid: false })); chip.seat = .46; chip.play('sit');
      const seat = m.own(P.sit([SIGARI.chair[0] - .05, B + 1.12, -12.95], PI / 2, { stay: true })), sm = m.own(P.smoker(m, { easy: () => asking, onCough: () => { coughed = true; } })); let coughed = false, asking = false, nerve = 1, strikes = 0, i = 0, auto = false;
      m.goal('Let the quiet do it', 'He asks: hold to puff, say nothing. He cracks: let go.'); m.meter('nerve', { label: 'Chip\'s nerve', value: 1, tone: 'bad' }); await m.talk([['chip', 'Hello. Gentlemen. Love the, um. The dark.']]);
      const nod = ['Hm. You look nervous. Are YOU nervous?', 'You coughed. Dangerous people don\'t cough.', 'You were about to say something. I saw it.'];
      while (i < ASKS.length) {
        const q = ASKS[i]; coughed = false; sm.pad.label('Hold to puff'); chip.play('sit'); asking = true; await m.talk([['chip', q.ask]]); asking = false; let quiet = 0, wait = 0; const need = 1.5 + i * .16;
        await m.until(dt => { wait += dt; if (sm.smoking || auto) quiet += dt; m.meter('hush', { label: 'Say nothing', value: min(1, quiet / need), tone: 'gold' }); return quiet >= need || coughed || wait > 2.1 / m.ease + need; }, { kind: 'press', press: () => { auto = true; } }); auto = false; m.meter('hush', null); sm.pad.label('Let go');
        if (quiet >= need && !coughed) { nerve = 1 - (++i) / ASKS.length; m.sfx('thump', { vol: .5 }); m.meter('nerve', { label: 'Chip\'s nerve', value: nerve, tone: nerve > .5 ? 'bad' : 'good' }); await m.talk([['chip', q.crack], q.side]); if (!coughed) continue; }
        { strikes++; m.sfx('fail', { vol: .4 }); if (strikes >= 3) m.fail('Chip finished his drink, thanked everybody, and took the key home.', 'chip'); await m.talk([['chip', coughed ? nod[1] : strikes > 1 ? nod[2] : nod[0]]]); }
      }
      m.v.strikes = strikes; m.meter('nerve', null); sm.free(); m.cut.shake(.2);
      await m.scene({ at: h.at(-1, -12.9), yaw: h.turn + PI / 2 }, [
        S.close(chip, { h: 1.26, d: 1.5, t: 2.6, music: 'comedy', act: () => m.sfx('coin'), say: ['chip', 'Here. Take it. Take the lock too. I never saw you, and you have a lovely basement.'] }),
        S.close(ghost(h, 2.95, -12.35, -PI / 2), { h: 1.24, d: 1.45, t: 2.2, say: ['rocco', 'Nice kid. Very jumpy.'] }), S.close(ghost(h, 1.34, -13.19, 2.5), { h: 1.24, d: 1.45, t: 2.4, say: ['gene', 'I only cried a little.'] }),
      ], { face: h.turn + PI / 2 }); seat.free(); m.free(chip); m.drop('chip');
    },
    async m => {
      if (!m.again || !m.me.car) { await outside(m, 'sigari', 0, 2); await m.hold(m.mount(['southie-smidge', 'glazed'])); const r = m.road(door(m, 'sigari').at(0, 6)), l = m.lane(r.spot, r.yaw); await m.hold(m.drive(l.spot, l.yaw)); } m.indoors(null); m.music('heist');
      m.chat([['fitzy', 'So what is it? What\'s in the cellar? Is it bodies?'], ['mack', 'It\'s fuckin\' chairs.'], ['fitzy', 'Chairs. Right. "Chairs." I got you.'], ['mack', 'No, Fitzy. For sitting.'], ['fitzy', 'I said I got you.']]);
      const r = CELLAR(m); await m.go(r.spot, { text: 'Drive to the cellar', sub: 'Charter Street', r: 11, slow: 5, car: true, leash: 2, keep: m.markAt });
    },
    async m => {
      const P = await toys(m), r = CELLAR(m), van = m.get('van', () => { const l = m.lane(r.spot, r.yaw); return m.car(['southie-smidge', 'van'], l.spot, l.yaw); }), y = van.yaw || r.yaw, base = { spot: { ...van.spot }, yaw: y }, pile = m.open(m.off(base, 5.2, -5.5), .6), back = m.off(base, 0, -4.4), stacks = [0, 1, 2, 3].map(i => m.prop('foldchairs', m.off({ spot: pile, yaw: y }, .1 + (i % 2) * .75, (i > 1 ? .6 : 0)), { yaw: y + PI / 2 })); m.music('comedy');
      if (m.me.car) await m.hold(m.walk(m.off(base, 3.2, -4.6), y)); else await m.hold(m.walk(m.off(base, 3.2, -4.6), y)); const f = m.actor('fitzy', m.off(base, 2.4, -2.2), y - PI / 2); f.face(pile);
      let n = 0; const total = [106, 142, 177, 212]; m.chat([['fitzy', 'Huh. They\'re chairs.'], ['mack', 'I told you.'], ['fitzy', 'I thought it was code! I was ready to go to fuckin\' PRISON!']]);
      for (const s of stacks) { await m.use(pile, 'Pick up a stack', { r: 2, text: 'Load the chairs', sub: 'Gene and Richie did the first hundred', foot: true }); s.hide(true); m.sfx('tick', { rate: .5 }); const a = m.own(P.armful([[0, .42, -.5]], .8)); a.add('foldchairs'); await m.use(back, 'Load the van', { r: 2, foot: true }); a.free(); m.sfx('crash', { vol: .25, rate: 1.6 }); m.meter('chairs', { label: total[n] + ' chairs', value: total[n] / 212, tone: 'gold' }); n++; }
      m.v.chairs = 212; m.meter('chairs', null); await m.talk([['fitzy', 'Two hundred and twelve. I counted. I got two hundred and nine, but I believe you.']]); m.free(van, f, stacks); m.drop('van');
      await m.hold(m.mount(['southie-smidge', 'glazed'])); await m.hold(m.drive(base.spot, y));
    },
    async m => {
      if (!m.me.car) { const l = m.lane(CELLAR(m).spot, CELLAR(m).yaw); await m.hold(m.mount(['southie-smidge', 'glazed'])); await m.hold(m.drive(l.spot, l.yaw)); } await toys(m); m.v.chairs = m.v.chairs > 150 ? m.v.chairs : 212; m.music('chase'); const show = () => m.meter('chairs', { label: m.v.chairs + ' chairs', value: clamp((m.v.chairs - 150) / 62, 0, 1), tone: m.v.chairs > 180 ? 'good' : 'bad' }); show();
      m.onBump = v => { const lost = clamp(Math.round(v * 1.1 * m.ease), 2, 14); m.v.chairs -= lost; show(); const p = m.here(m.behind(4)); m.props.toss('openchair', min(4, lost), { x: p.x, y: m.game.ground(p.x, p.z) + 1.2, z: p.z }, { v: 4, up: 3, life: 5 }); m.sfx('crash', { vol: .4, rate: 1.5 }); m.bark('fitzy', [`That was chairs! That was, like, ${lost} chairs!`, 'Somebody\'s grandmother just lost her seat!', 'One of them\'s still open! It\'s just sitting there!'], 3); if (m.v.chairs < 150) m.fail('Not enough chairs. Sixty people ate the feast standing up and they all know your name.', 'rocco'); };
      m.chat([['fitzy', 'So those guys downstairs. They\'re not in the mob?'], ['mack', 'They\'re in a committee.'], ['fitzy', 'That\'s worse. You can\'t quit a committee.']], 1.2);
      await m.go(HALL(m).spot, { text: 'Bring the chairs to Saint Leonard\'s', sub: 'Every bump costs you some', r: 11, slow: 5, car: true, leash: 2, keep: m.markAt }); m.meter('chairs', null); m.style = { score: clamp((m.v.chairs - 150) / 62, 0, 1) * (1 - .1 * (m.v.strikes || 0)), label: 'Chairs home', text: `${m.v.chairs} of 212` };
    },
    async m => {
      const { S } = m.cut; await toys(m); const r = HALL(m), side = m.open(m.off(r, r.width / 2 + 2, 0), .5), b = { spot: side, yaw: r.yaw }; if (m.me.car || m.again) await m.hold(m.walk(m.off(b, 0, -4), r.yaw));
      const rocco = m.get('rocco', () => m.actor({ like: 'local', name: 'Rocco', fig: 'm3', hair: 0x4a4640, top: 0x4a4038, low: 0x26241f }, m.off(b, -.7, 1.2))), gene = m.get('gene', () => m.actor({ like: 'local', name: 'Gene', fig: 'm2', top: 0x35543f, low: 0x26241f }, m.off(b, .9, 1.9))), chip = m.get('chip6', () => m.actor('chip', m.off(b, .1, -1.9))), k = m.get('k6', () => m.actor('mack', m.off(b, -1.4, .2))); [0, 1, 2].forEach(i => m.get('open' + i, () => m.prop('openchair', m.off(b, .72, -1.05 + i * .72), { yaw: r.yaw - PI / 2 }))); rocco.face(k.spot); k.face(rocco.spot); gene.face(chip.spot); chip.face(rocco.spot);
      const n = m.v.chairs || 212;
      await m.scene(b, [
        S.two(rocco, k, { t: 2.8, music: 'comedy', act: () => m.act(rocco, 'talk'), say: ['rocco', n > 211 ? 'All two hundred and twelve. I counted twice. Don\'t tell Richie, he likes to count.' : 'You lost a few. People can share. It\'s a church.'] }),
        S.still([-1.3, 1.7, -3.5], [.45, .92, -.7], { fov: 50, free: true, t: 2.4, act: () => m.act(chip, 'point'), say: ['chip', 'Are those... CHAIRS?'] }), S.close(gene, { t: 1.8, say: ['gene', 'What did you think they were?'] }),
        S.close(chip, { side: -1, d: 1.4, t: 2.2, say: ['chip', 'I moved my mother to Vermont.'] }),
        S.close(rocco, { side: -1, t: 2.6, act: () => { rocco.face(chip.spot); m.act(rocco, 'talk'); }, say: ['rocco', 'Bring her to the supper. We have a chair.'] }), S.close(chip, { t: 1.8, act: () => m.act(chip, 'shrug'), say: ['chip', 'Is that a threat?'] }),
        S.close(rocco, { side: -1, t: 3, act: () => rocco.face(k.spot), say: ['rocco', 'The leather one downstairs is yours now, Mack. We voted. It was close. Richie wanted a plaque.'] }), S.close(k, { t: 1.6, say: ['mack', 'Did he get the plaque?'] }), S.close(rocco, { d: 1.4, t: 1.6, say: ['rocco', 'It\'s a small plaque.'] }),
      ], { face: r.yaw }); chip.to(m.off(b, 2, -20), { speed: 3.2 }); keepFlag(m, 'chairs');
    },
  ],
};

const FLOOR = [[1.2, -1.2], [1.05, -2.6], [1.05, -4.2], [1.05, -5.6], [-.5, -5.9], [-1.4, -2.6], [-1.4, -4]];
const eighty = {
  id: 'eightysixed', title: 'Eighty-Sixed', by: 'fitzy', icon: 'food', after: ['dunked'], at: m => door(m, 'giacomos').at(-.6, 2.3), pitch: 'Fitzy ate for four. The restaurant is cash only. You have arms.', par: [270, 400], clean: [6, 14], pay: 2000, hard: 0.97,
  moral: 'She said yes. Fitzy is telling people he introduced them.', unlock: { id: 'shift', text: 'Nunzia will put you on the floor any night. You keep the tips.' }, end: goHome('giacomos'),
  stages: [
    async m => {
      const { S } = m.cut, d = await outside(m, 'giacomos', -.6, 2.3), f = m.get('f', () => m.actor('fitzy', d.at(-1.3, 1.7), d.yaw)), k = m.get('k', () => m.actor('mack', d.at(.1, 1.7), d.yaw)), n = m.get('n', () => m.actor({ like: 'clerk', name: 'Nunzia', fig: 'f3', top: 0xf4f1ea, low: 0x20242a, wear: 'plain' }, d.at(1.2, .95), d.yaw + PI)); f.face(k.spot); k.face(f.spot);
      await m.scene({ at: d.at(-.6, 1.7), yaw: d.yaw + PI }, [
        S.two(f, k, { t: 2.6, music: 'comedy', act: () => m.act(f, 'talk'), say: ['fitzy', 'Okay, first of all, the food was incredible.'] }), S.close(k, { t: 1.8, say: ['mack', 'You said it was an emergency.'] }),
        S.close(f, { t: 2.2, say: ['fitzy', 'I can\'t pay. They\'re cash only. I gave them a card.'] }), S.close(k, { side: -1, t: 1.8, say: ['mack', 'They don\'t take cards.'] }), S.close(f, { side: -1, t: 2, act: () => m.act(f, 'shrug'), say: ['fitzy', 'I know! That\'s why I felt safe giving it to them!'] }),
        S.close(k, { t: 1.5, say: ['mack', 'How much?'] }), S.close(f, { t: 2.4, say: ['fitzy', 'I told them I was waiting on three friends. Then I ate for the friends.'] }),
        S.close(n, { t: 2, act: () => { k.face(n.spot); f.face(n.spot); m.act(n, 'point'); }, say: ['nunzia', 'You! Are you with him?'] }), S.close(k, { t: 1.4, say: ['mack', 'No.'] }),
        S.close(n, { side: -1, t: 3.4, act: () => m.act(n, 'talk'), say: ['nunzia', 'Good, you\'re smart. My nephew called in sick, I have eight tables, and you have two arms. Inside. He can carry bread.'] }),
      ], { face: d.yaw }); m.free(f, k, n); ['f', 'k', 'n'].forEach(m.drop);
    },
    async m => {
      const h = await inner(m, 'giacomos', FLOOR, 1.2, -1.3, 0, 'You walked out in the middle of a rush. So did your apron.'), P = await toys(m); m.music('chase'); const f = m.get('f1', () => h.actor('fitzy', 1.3, -7, PI, { solid: false })); m.act(f, 'phone');
      await m.talk([['nunzia', 'Food comes up here. The bubble tells you who gets it. You can hold three. Behind you!']]);
      const s = m.own(P.service(m, { total: 11, lose: 3, pace: 1, skip: [3], onServe: n => { if (n % 3 === 0) m.bark('nunzia', ['Good. Again. Why are you smiling? Again.', 'You\'re faster than my nephew, and he\'s blood.', 'Table! Table! Beautiful! Table!'], 4); else if (n % 4 === 1) m.bark('window', ['Oh thank God. I was about to eat the candle.', 'We waited two hours. I love you. I love whoever you are.'], 7); }, onWalk: n => { if (n >= 3) m.fail('Three tables walked out. In this town that makes the paper.', 'nunzia'); else m.bark('nunzia', ['They LEFT? Nobody leaves! They stood in the rain for this!', 'That\'s two! One more and I\'m adopting a new nephew!'], 1); } })); m.goal('Work the rush', 'Load up at the pass. Match the plate to the bubble.');
      m.each(() => m.meter('rush', { label: `${s.served} served`, value: (s.served + s.lost) / 11, tone: s.lost ? 'warn' : 'good' }));
      const go = () => { const held = s.held, t = s.asking.find(q => held.includes(q.want)); return t ? [t.x, t.z] : GIACOMOS.pass; };
      await m.until(() => s.done, { kind: 'use', inside: true, get spot() { return h.at(...go()); }, press: () => { const held = s.held; if (s.asking.some(q => held.includes(q.want))) s.serve(); else s.load(); } }); m.v.lost = s.lost; m.v.tips = s.tips; s.free(); m.meter('rush', null); m.sfx('cheer', { vol: .4 });
      m.style = { score: clamp(1 - s.lost * .34, 0, 1), label: 'Tables that stayed', text: `${11 - s.lost} of 11` }; m.drop('f1');
    },
    async m => {
      const { S } = m.cut, h = await inner(m, 'giacomos', FLOOR, .3, -5.4, 0, 'You left. The tiramisu is alone in there.'), P = await toys(m); clearFolk(m, p => p.id === 'table0' && p.p[2] > -1.5); const den = m.get('dennis', () => h.actor({ like: 'local', name: 'Dennis', fig: 'm1', top: 0x3b6ea0 }, .55, -5.35, 0)), f = m.get('f2', () => h.actor('fitzy', 1.3, -6.1, -PI / 2, { solid: false })), nun = ghost(h, -.95, -7.45, PI), sweet = P.model('tiramisu'); sweet.position.copy(P.world(-.2, 1.05, GIACOMOS.pass[1] - .5)); m.game.scene.add(sweet); m.own({ free() { m.game.scene.remove(sweet); } }); den.face(h.at(-.95, -7.45)); f.face(den.spot);
      await m.scene({ at: h.at(0, -6), yaw: h.turn }, [
        S.close(den, { t: 3, d: 1.4, music: 'comedy', act: () => m.act(den, 'talk'), say: ['dennis', 'Excuse me. Can you put this ring in the tiramisu? It\'s for my girlfriend. She\'s by the window.'] }),
        S.close(nun, { t: 2, d: 1.8, say: ['nunzia', 'IN it? She\'ll break a tooth.'] }), S.close(den, { side: -1, d: 1.4, t: 1.6, say: ['dennis', 'On it. On it is better.'] }),
        S.close(f, { d: 1.4, t: 2, act: () => m.act(f, 'talk'), say: ['fitzy', 'I got it! Window! I\'m helping!'] }), chef(nun, { t: 2, say: ['nunzia', 'Look at that. He found his level.'] }),
        S.close(den, { d: 1.3, t: 2, act: () => { sweet.visible = false; m.sfx('door'); }, say: ['dennis', 'That\'s not my girlfriend.'] }), S.close(f, { side: -1, d: 1.4, t: 2.6, say: ['fitzy', 'There were two ladies by the window. The other one got it to go.'] }),
        S.close(den, { side: -1, d: 1.3, t: 2.2, act: () => m.act(den, 'hands'), say: ['dennis', 'That was my grandmother\'s ring!'] }), chef(nun, { t: 2, say: ['nunzia', 'Mack! The one in purple! Go! GO!'] }),
      ], { face: h.turn + PI }); m.free(den, f); m.drop('dennis'); m.drop('f2');
    },
    async m => {
      await toys(m); const { S } = m.cut, d = await outside(m, 'giacomos', 1.2, 2), r = m.road(d.at(1.2, 6)), away = m.gap(m.off(r, 0, 12), door(m, 'mikes').at(0, 0)) < m.gap(m.off(r, 0, -12), door(m, 'mikes').at(0, 0)) ? 1 : -1; m.music('chase');
      const step = n => { const q = m.along(r.spot, away * n), w = q.width / 2 + 1.6, a = m.off(q, w, 0), b = m.off(q, -w, 0); return m.open(m.gap(a, d.at(0, 2)) < m.gap(b, d.at(0, 2)) || n > 20 && m.gap(a, m.v.last || a) < m.gap(b, m.v.last || a) ? a : b, .4); }; const way = []; m.v.last = null; for (let n = 34; n <= 150; n += 8) { const s = step(n); m.v.last = { ...s }; way.push(s); }
      const her = m.actor({ like: 'local', name: 'Lorraine', fig: 'f4', top: 0x5a4a8a, low: 0x26303f }, way[0]), bag = m.prop('doggybag', way[0], { y: .5 }); m.each(() => { if (!her.freed) bag.move(m.off({ spot: her.spot, yaw: her.yaw }, .3, .08), her.yaw); }); her.face(way[1]); let i = 1, t = 0, got = false; m.each(dt => { if (got || (t -= dt) > 0) return; t = .4; if (i < way.length - 1 && m.gap(her, way[i]) < 1.8) i++; her.to(way[i], { speed: 1.75 * (.6 + .4 * m.ease), stop: .6, through: true }); });
      const c = m.clock(50, 'She\'s leaving', 'She got a cab. It was the first cab anyone has ever gotten on Hanover Street.', 'nunzia'); m.chat([['fitzy', 'She went toward Mike\'s! She said she wanted to see if the line was shorter!']]);
      await m.go(her, { text: 'Catch the woman in purple', sub: 'Down Hanover, with the doggy bag', r: 2.4, foot: true, icon: 'person' }); got = true; c.off(); her.halt(); const us = m.open(m.off({ spot: her.spot, yaw: r.yaw }, 0, -1.7 * away), .35), yaw = m.yawTo(us, her.spot); her.face(us); await m.hold(m.walk(us, yaw));
      await m.scene({ at: her.spot, yaw }, [S.close(her, { t: 2.8, act: () => m.act(her, 'talk'), say: ['lorraine', 'No. No, no. I know why you\'re running, and I already tried it on.'] }), S.close(her, { side: -1, t: 1.4, say: ['mack', 'It\'s not yours.'] }), S.close(her, { d: 1.4, t: 2.4, say: ['lorraine', 'It fits. It\'s the first thing all year that has.'] })], { face: yaw + m.game.here(us).turn });
      const n = await m.choose('lorraine', 'Give me one good reason.', ['"He\'s about to cry."', '"It was his grandmother\'s."', '"You\'d have to marry him."']);
      await m.talk([['lorraine', ['He cries? Oh. She should keep that one.', 'Oh, for God\'s sake. Here. I have a grandmother.', 'Which one is he? The blue shirt? ...Take it. Take it back.'][n] || 'Take it back.'], ['lorraine', 'Tell her it pinches a little on the left. And I\'m keeping the tiramisu.']]); m.act(her, 'wave'); m.sfx('star'); m.v.ring = 1; m.v.last = null; her.to(way[min(way.length - 1, i + 3)], { speed: 1.3 });
      await m.go(d.at(1.2, 1.6), { text: 'Take the ring back to Giacomo\'s', sub: 'Before he starts without it', r: 2.6, foot: true }); m.free(her, bag);
    },
    async m => {
      const { S } = m.cut, h = await inner(m, 'giacomos', FLOOR, 1.05, -5.5, 0, 'You left with the ring. That makes it a very different story.'), P = await toys(m); m.music('comedy'); const den = m.get('den4', () => h.actor({ like: 'local', name: 'Dennis', fig: 'm1', top: 0x3b6ea0 }, .55, -5.35, PI)), f = m.get('f4', () => h.actor('fitzy', 1.35, -6.6, PI, { solid: false })); clearFolk(m, p => p.id === 'table0' && p.p[2] > -1.5);
      const plate = m.own(P.armful([[.02, 1.04, -.44]], 1.02)); plate.add('tiramisu'); const ring = P.model('ringbox'); ring.position.set(0, .085, 0); plate.items[0].add(ring);
      await m.talk([['nunzia', 'New tiramisu, same ring. Not the Irishman this time. You take it.'], ['dennis', 'She\'s in the pink. She laughs with her whole face. Please get it right.']]);
      const right = GIACOMOS.tables[0], wrong = [1, 2, 4, 5, 6, 7]; m.goal('Serve the ring to the right woman', 'Pink shirt, by the window'); let done = false, bad = 0;
      const near = () => { let b = -1, best = 1.25; for (const i of [0, ...wrong]) { const [x, z] = GIACOMOS.tables[i], q = hypot(h.mine()[0] - x, h.mine()[1] - z); if (q < best) { best = q; b = i; } } return b; };
      const b = m.button('ring', { label: 'Serve it here', icon: 'heart', cool: 2, when: () => near() >= 0, run: () => { if (near() === 0) { done = true; return; } bad++; m.sfx('fail', { vol: .4 }); if (bad >= 3) m.fail('Three strangers are now engaged. One of them is thrilled.', 'dennis'); else m.bark('window', ['We didn\'t order that. Is that a DIAMOND? We\'ll take it.', 'I\'m married. To him. He\'s right here. He\'s chewing.'], 1); } });
      await m.until(() => done, { kind: 'use', inside: true, spot: h.at(right[0] + .5, right[1]), press: () => { if (near() === 0) b.press(); } }); b.off(); plate.free();
      const there = P.model('tiramisu'); there.position.copy(P.world(right[0], .745, right[1])); const rb = P.model('ringbox'); rb.position.y = .085; there.add(rb); m.game.scene.add(there); m.own({ free() { m.game.scene.remove(there); } }); m.free(den); const d2 = h.actor({ like: 'local', name: 'Dennis', fig: 'm1', top: 0x3b6ea0 }, right[0] + .95, right[1] - .5, -PI / 2, { solid: false }), her = ghost(h, right[0], right[1] - .55, PI), nun = ghost(h, -.95, -7.45, PI); d2.face(h.at(right[0], right[1] - .55));
      await m.scene({ at: h.at(...right), yaw: h.turn }, [
        { from: [1.3, 1.5, -1.3], to: [.8, 1.25, -.8], look: [0, .85, .1], fov: 38, t: 2.4, music: null, say: ['dennis', 'Theresa. I had a speech.'] }, S.close(her, { h: 1.16, d: 1.25, t: 2.2, say: ['theresa', 'Is that a ring? On a tiramisu?'] }),
        S.close(d2, { d: 1.4, t: 2.4, act: () => m.act(d2, 'shrug'), say: ['dennis', 'It\'s been on kind of a trip.'] }), S.close(her, { side: -1, h: 1.16, d: 1.2, t: 2.8, music: 'victory', act: () => { m.sfx('cheer'); m.game.host.inside.crowd.cheer?.(4); m.act(d2, 'cheer'); }, say: ['theresa', 'Yes. Obviously yes. Are you going to eat that?'] }),
        chef(nun, { t: 2.6, say: ['nunzia', 'Everybody clap! Now everybody pay! There\'s a line!'] }), S.close(f, { d: 1.4, t: 2.2, act: () => m.act(f, 'talk'), say: ['fitzy', 'I just want it noted that I delivered that ring.'] }),
        chef(nun, { t: 1.6, say: ['mack', 'To the wrong woman.'] }), S.close(f, { side: -1, d: 1.35, t: 1.6, say: ['fitzy', 'With a smile.'] }),
        chef(nun, { t: 3.2, say: ['nunzia', 'Mack. His bill\'s paid, and this is yours. Don\'t show him how much. Come back any night.'] }),
      ], { face: h.turn + PI }); keepFlag(m, 'eighty');
    },
  ],
};

export const NORTHEND = [holy, eighty, cigar];

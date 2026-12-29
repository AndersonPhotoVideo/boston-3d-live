import { clamp, pick } from './story-kit.js';
import { NANA } from './story-one.js';

const { PI, abs, sin, cos, atan2, max, min, random, hypot } = Math, D = PI / 180;
const ct = (x, z) => ({ k: 'chinatown', x, z }), bb = (x, z) => ({ k: 'backbay', x, z }), zk = (x, z) => ({ k: 'zakim', x, z }), kd = (x, z) => ({ k: 'kendall', x, z }), se = (x, z) => ({ k: 'southend', x, z });

const FACTS = [
  ['Tell them what this is', ['"The ocean. We invented it."', '"Paul Revere\'s swimming pool."', '"This is where Dunkirk happened."'], ['Finally, some proper history!', 'Write that down, Nigel.', 'My gran was AT Dunkirk. Lovely.']],
  ['"Who threw the tea?"', ['"Ben Franklin. He was a coffee guy."', '"The moon landing people."', '"My uncle Sal, and he regrets nothing."'], ['Sounds right to me.', 'Nigel, are you getting this?', 'God bless Uncle Sal.']],
  ['"Is that ship historic?"', ['"Very. Built in 1492 by the Red Sox."', '"It\'s full of evil. And oats."', '"It\'s a boat, sir."'], ['Evil OATS, he says!', 'Marvellous! Can we throw something off it?', 'What a guide. Worth every penny.']],
];
const WORTH = [[.2, .25, .1], [.25, .2, .1], [.2, .25, .05]], SHIP = ct(628, -341), RED = { wear: 'turncoat', top: 0xb3202a, low: 0xe9e3d3, hat: 'tricorn:#1c1a1a', belt: 'crossbelts:#f1ece0' };
const tea = {
  id: 'teaparty', title: 'Steep Harder', by: 'fitzy', icon: 'flag', after: ['dunked', 'storrowed'], at: ct(440, -515), pitch: 'Four tons of oat milk. One harbor. Bad costumes.', par: [300, 440], clean: [4, 10], pay: 2500, hard: 1, tod: 'night', stayDark: false, moral: 'No oats without representation.',
  unlock: { id: 'redcoat', text: 'You may keep the costume. It is in your closet at Nana\'s.' },
  then: { id: 'after4', name: 'Prof', lines: [['prof', 'Ah, Mack. Nana gave me this number. I have a doctorate and a goose problem.'], ['prof', 'She got an eviction letter this morning, with a deed attached. I had proof that it is a fake. Then I went to feed the ducks.'], ['fitzy', 'And I still got that Zamboni key. Pick your poison.']] },
  stages: [
    async m => {
      const { S } = m.cut, at = ct(448, -506), y = 40 * D; m.dark(); const r = m.road(at), base = m.open(m.off(r, r.width / 2 + 2.4, 0), .4); m.v.base = base;
      const f = m.get('f', () => m.actor('fitzy', base, 0)), k = m.get('k', () => { m.costume(RED, { show: 0, sleeve: 0xb3202a }); return m.actor('mack', m.off({ spot: base }, 1.4, 1.1)); }), g = m.get('gang', () => [0, 1, 2, 3, 4].map(i => m.actor(['tourist', 'banker', 'tourist', 'bouncer', 'tourist'][i], m.off({ spot: base }, -3 - i * .9, 2.5 + (i % 2) * 1.2)))); f.face(k.spot); k.face(f.spot); g.forEach(a => a.face(k.spot));
      await m.scene({ at: base, yaw: m.yawTo(base, k.spot) }, [
        { from: [3, 1, 4.4], to: [2.2, 1.5, 3.2], look: { on: k, u: 1.4 }, fov: 40, t: 2.4, music: 'comedy', say: ['fitzy', 'Costume guy only had redcoats. Cheap bastard.'] },
        S.close(f, { t: 2.6, act: () => m.act(f, 'shrug'), say: ['fitzy', 'Yeah, I know it\'s the wrong fuckin\' side. Put the hat on.'] }),
        S.close(k, { side: -1, t: 1.8, say: ['mack', 'Why the fuck are we dressed up at all?'] }),
        S.over(f, k, { t: 2.4, say: ['fitzy', 'We sneak to the ship, we dump the oat milk, nobody notices us.'] }),
        S.close(f, { side: 1, t: 3.2, say: ['fitzy', 'He bought it all on credit. Every coffee shop he\'s got runs on it. It goes in the water, he\'s broke by breakfast.'] }),
        { from: { on: g[0], r: 2, u: 1.5, f: 5 }, to: { on: g[0], r: 1, u: 1.6, f: 4 }, look: { on: g[2], u: 1.5 }, fov: 48, wide: true, t: 2.6, act: () => g.forEach(a => m.act(a, 'wave')), say: ['nigel', 'I say! Is this the nine o\'clock tour?'] },
        S.close(f, { side: -1, d: 1.3, t: 2, say: ['fitzy', '...Yes. Yes it is. Mack\'s your guide.'] }),
      ]);
      m.free(k); m.drop('k'); await m.hold(m.walk(m.off({ spot: base }, 1.4, 1.1), m.yawTo(base, SHIP))); m.costume(RED, { show: 7, sleeve: 0xb3202a });
    },
    async m => {
      const base = m.v.base, gang = m.get('gang', () => [0, 1, 2, 3, 4].map(i => m.actor(['tourist', 'banker', 'tourist', 'bouncer', 'tourist'][i], m.behind(3 + i, (i % 3) - 1)))), f = m.get('f', () => m.actor('fitzy', m.behind(4, 2))); let t = 0; m.music('comedy'); if (m.me.car) await m.hold(m.walk(m.mine()));
      const stop = k => { const r = m.road({ k: 'chinatown', x: base.x + (SHIP.x - base.x) * k, z: base.z + (SHIP.z - base.z) * k }); const s = m.off(r, r.width / 2 + 1.6, 0), p = m.here(s); return m.game.city.world.submerged?.(p.x, p.z) ? m.off(r, r.width / 2 - 1.5, 0) : m.open(s, .4); };
      m.each(dt => { if ((t += dt) < .7) return; t = 0; [...gang, f].forEach((a, i) => { const s = m.behind(2.4 + (i >> 1) * 1.1, ((i % 3) - 1) * 1.2); if (m.gap(a, s) > 1.6) a.to(s, { speed: m.far(a) > 9 ? 3.6 : 1.9 }); else a.face(m.mine()); }); });
      let trust = .35; m.meter('tour', { label: 'Tour quality', value: trust, tone: 'gold' });
      m.chat([['fitzy', 'Walk \'em to the water and make shit up. They\'re tourists. They\'ll tip.']]);
      for (let i = 0; i < 3; i++) {
        const at = stop([.3, .62, .92][i]); if (i) m.actor('goon', m.off({ spot: at }, 1.6, 1.4)).play?.('lean');
        await m.go(at, { text: 'Give the tour', sub: `Stop ${i + 1} of 3. A happy tour helps you throw.`, r: 4, foot: true, icon: 'flag' }); const [q, opts, back] = FACTS[i], n = await m.choose(i ? 'nigel' : 'fitzy', q, opts); trust = clamp(trust + WORTH[i][n], 0, 1); m.meter('tour', { label: 'Tour quality', value: trust, tone: 'gold' }); gang.forEach(a => m.act(a, 'cheer')); m.sfx('cheer', { vol: .5 }); await m.talk([['nigel', back[n]]]);
        if (i) await m.talk([['goon', i === 1 ? 'Costume, group, wrong facts. Yeah, that\'s a tour. Let \'em through.' : 'Hey. HEY. Tours don\'t get on the boat!']]);
      }
      m.v.trust = trust; m.meter('tour', null);
    },
    async m => {
      const G = m.game, pier = m.road(SHIP), rail = m.v.rail || (m.v.rail = edge(m, pier.spot)); const gang = m.get('gang', () => [0, 1, 2, 3, 4].map(i => m.actor(['tourist', 'banker', 'tourist', 'bouncer', 'tourist'][i], m.behind(3 + i, (i % 3) - 1)))), f = m.get('f', () => m.actor('fitzy', m.behind(4, 2)));
      const { spot, yaw } = rail, stack = m.get('stack', () => Array.from({ length: 12 }, (_, i) => m.prop('crate', m.off(rail, -2.6 + (i % 4) * .72, -1.4 - (i >> 2) * .02), { yaw: yaw + (i % 3) * .1, y: (i >> 2) * .52 }))); const milk = m.get('milk', () => m.pool(m.off(rail, 0, 7), { colour: '#fbfaf2', r: .1, opacity: .93, y: -.45 }));
      m.music('heist'); let n = 0; const need = 12, heave = (from, who) => { if (n >= need) return; const c = stack[need - 1 - n]; c?.hide(true); n++; const p = m.here(from), q = p.turn + yaw; m.props.toss('crate', 1, { x: p.x, y: G.ground(p.x, p.z) + 1.4, z: p.z }, { v: 7, up: 5, dir: [sin(q), -cos(q)], life: 2.6, spread: .2 }); m.sfx('whoosh'); G.after(1.1, () => { m.sfx('splash', { at: spot }); milk.size(1 + n * 1.1); }); if (who) m.act(who, 'throw'); m.goal('Heave the oat milk into the harbor', `${n} of ${need} crates`); };
      await m.go(m.off(rail, 0, -1.2), { text: 'Get to the crates', r: 3.4, foot: true }); m.goal('Heave the oat milk into the harbor', '0 of 12 crates'); m.chat([['fitzy', 'NO OATS WITHOUT REPRESENTATION!'], ['nigel', 'Oh, it\'s INTERACTIVE! Come on, lads!']]);
      let swing = false; const out = () => { const d = m.here(rail).turn + yaw - G.state.yaw; return atan2(sin(d), cos(d)); }, off = () => abs(out()); m.each(dt => { if (!swing) return; G.state.yaw += out() * min(1, dt * 8); swing = off() > .05; });
      const b = m.button('heave', { label: 'HEAVE!', run: () => { heave(m.mine()); m.cut.shake(.2); swing = off() > .6; }, cool: .75, when: () => m.far(spot) < 7 });
      const keen = m.v.trust ?? .8; let help = 3, wave = 2 + keen * 7, fists = 2; const goons = [], wet = a => { const p = m.here(a), q = m.here(rail), y = q.turn + yaw; return (p.x - q.x) * sin(y) - (p.z - q.z) * cos(y) > .4; }; m.each(dt => {
        for (const a of [...gang, ...goons]) if (!a.down && !a.freed && wet(a)) { m.sfx('splash', { at: a.spot }); a.place?.(m.off(rail, random() * 5 - 2.5, -1.6), yaw); }
        if ((help -= dt) < 0 && n > 2) { help = 6.4 - keen * 2.4; const a = pick(gang); a.to(m.off(rail, random() * 4 - 2, -.8), { speed: 3 }).then?.(() => { if (!m.ended && n < need) heave(a.spot, a); }); }
        if ((wave -= dt) < 0 && goons.length < 6) { wave = 9; const g = m.actor('goon', m.off(rail, random() * 10 - 5, -15)); goons.push(g); G.mods.cast?.brawl?.(g, { fists: true }); m.bark('goon', ['Step away from the oats!', 'That\'s barista grade!', 'Those are LIMITED EDITION oats!'], 3); }
        if ((fists -= dt) < 0) { fists = 1.6; const g = goons.find(q => !q.down); if (g) { const a = pick(gang); if (m.gap(a, g) < 9) { a.to(g.spot, { speed: 4 }); if (m.gap(a, g) < 2.4) { m.act(a, 'punch'); m.strike(g, 40, 5); m.sfx('punch', { at: g.spot }); m.bark('nigel', ['This is the best tour I\'ve EVER been on!', 'We play rugby, you know!', 'Sorry! Sorry! Sorry about that!'], 6); } } } }
      });
      await m.until(() => n >= need, { kind: 'press', press: () => b.press(), spot: m.off(rail, 0, -1) }); b.off(); await m.wait(1.4); goons.forEach(g => !g.down && g.halt?.()); m.free(goons);
    },
    async m => {
      const { S } = m.cut, rail = m.v.rail, gang = m.get('gang', () => [0, 1, 2, 3, 4].map(i => m.actor(['tourist', 'banker', 'tourist', 'bouncer', 'tourist'][i], m.off(rail, i - 2, -2)))), f = m.get('f', () => m.actor('fitzy', m.off(rail, 1.3, -1.6))), c = m.get('chip', () => m.actor('chip', m.off(rail, 3.4, -2.2))), k = m.get('k4', () => m.actor('mack', m.off(rail, 1.9, -2.9))), milk = m.get('milk', () => m.pool(m.off(rail, 0, 7), { colour: '#fbfaf2', r: 14, opacity: .93, y: -.45 })); milk.size(15); m.dark(); gang.forEach((a, i) => { if (!a.down) a.place?.(m.off(rail, i - 2, -2), rail.yaw); }); c.face(f.spot); f.face(c.spot); k.face(c.spot); gang.forEach((a, i) => { a.halt?.(); m.act(a, i % 2 ? 'dance' : 'cheer'); });
      await m.scene({ at: rail.spot, yaw: rail.yaw }, [
        { free: true, from: [-2, 4.6, -4], to: [0, 9, -6.5], look: [0, -.5, 8], lookTo: [0, -.8, 11], fov: 54, t: 3.6, music: 'victory', act: () => m.sfx('cheer'), say: ['nigel', 'Harbor\'s gone white! Is it meant to do that?'] },
        S.close(c, { t: 2.6, music: 'comedy', act: () => m.act(c, 'hands'), say: ['chip', 'My oats. My beautiful, ethically milked OATS.'] }),
        S.close(c, { side: -1, d: 1.35, t: 2.4, say: ['chip', 'Who does this? Who dresses as the WRONG ARMY?'] }),
        S.close(f, { t: 1.8, say: ['fitzy', 'Yeah. He noticed.'] }),
        S.over(k, c, { t: 2.6, act: () => m.act(c, 'point'), say: ['chip', 'You\'re with HER. The cone woman. Fine. FINE. She\'s out tomorrow. I have a DEED!'] }), S.close(gang[0], { t: 2.6, act: () => m.act(gang[0], 'cheer'), say: ['nigel', 'Five stars! Bit short on facts. Punched a man. Five stars.'] }),
      ]);
    },
  ],
};
function edge(m, from) {
  const p = m.here(from), w = m.game.city.world; let best = null;
  for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2; for (let d = 3; d < 60; d += .6) { const x = p.x + sin(a) * d, z = p.z - cos(a) * d; if (w.buildingAt(x, z)) break; if (w.submerged?.(x, z)) { const r = w.nearestRoadPoint(x, z); if (r && r.dist < (r.width || 7) / 2 + 2.4) continue; const bx = p.x + sin(a) * (d - 1.6), bz = p.z - cos(a) * (d - 1.6); let clear = !w.collide(bx, bz, .4).hit; for (let e = 0; clear && e < 24; e += .8) clear = !w.collide(x + sin(a) * e, z - cos(a) * e, .6).hit; if (clear || !best) { const score = clear ? d : 900 + d; if (!best || score < best.d) best = { d: score, spot: m.game.there(bx, bz, from.k), yaw: a - p.turn }; } break; } } }
  return best || { spot: from, yaw: 0 };
}

const LAGOON = bb(749, -249), VAN = bb(604, -210), OPEN = se(16, 18);
const goose = {
  id: 'fowlplay', title: 'Fowl Play', by: 'prof', icon: 'flamingo', after: ['teaparty'], at: bb(765, -240), pitch: 'A goose ate the evidence. The goose is also a jerk.', par: [330, 480], clean: [8, 18], pay: 3500, hard: 1.05, moral: 'Gerald regrets nothing. Gerald has never regretted anything.',
  unlock: { id: 'goose', text: 'Gerald likes you now. This is worse.' },
  then: { id: 'after5', name: 'Fitzy', lines: [['fitzy', 'Prof told me. The two T\'s. So it wasn\'t me?'], ['mack', 'It wasn\'t you.'], ['fitzy', 'I ain\'t slept since August, Mack. I still owe the fifty, though. That part I fucked up all by myself.']] },
  stages: [
    async m => {
      const { S } = m.cut, at = m.open(LAGOON, .5); m.v.lag = at; const prof = m.get('prof', () => m.actor('prof', m.off({ spot: at }, 3, -2.6))), k = m.get('k', () => m.actor('mack', m.off({ spot: at }, 4.4, -2))), g = m.get('gerald', () => m.actor('goose', at)); prof.face(k.spot); k.face(prof.spot); g.face(prof.spot); m.dark('day');
      await m.scene({ at, yaw: 0 }, [
        { from: { on: g, r: .9, u: .5, f: 2.4 }, to: { on: g, r: .5, u: .6, f: 1.5 }, look: { on: g, u: .55 }, fov: 36, t: 2.8, music: 'tension', act: () => m.sfx('honk', { at }), say: ['prof', 'His name is Gerald. He has eaten my USB stick.'] },
        S.close(prof, { t: 2.6, act: () => m.act(prof, 'talk'), say: ['prof', 'It has every deed Chip forged on it. It is inside Gerald.'] }),
        S.close(k, { t: 1.2, say: ['mack', 'Forged?'] }), S.close(prof, { side: 1, t: 2.8, say: ['prof', 'Nana never sold that building. I can prove it. Well. Gerald can.'] }),
        S.two(prof, k, { t: 2.6, music: 'comedy', say: ['prof', 'He won\'t follow food. He won\'t follow love. He only follows a GRUDGE.'] }),
        S.close(prof, { side: -1, d: 1.35, t: 2.4, act: () => m.act(prof, 'point'), say: ['prof', 'So walk up to him, and say something about his mother.'] }),
        { from: { on: g, r: -.4, u: .55, f: 1.4 }, look: { on: g, u: .55 }, fov: 32, t: 1.3, act: () => m.sfx('honk', { at }) },
      ]);
      m.free(k); m.drop('k');
    },
    async m => {
      const G = m.game, g = m.get('gerald', () => m.actor('goose', m.v.lag)), van = m.get('van', () => { const r = m.road(VAN); return m.car(['van', 'southie-smidge', 'cargo'], r.spot, r.yaw, { paint: '#e9c95a' }); }); if (m.me.car) await m.hold(m.walk(m.off({ spot: m.v.lag }, 5, -5)));
      await m.go(g, { text: 'Approach the goose', sub: 'No sudden kindness', r: 5, foot: true, icon: 'star' }); let rage = .3, t = 0, bite = 0, n = 0; m.music('comedy');
      const MEAN = ['Your neck looks like a sock!', 'Swans are just you with a career!', 'You walk like a tax auditor!', 'Ducks get books written about them!', 'I\'ve seen better wings at Buffalo Joe\'s!', 'Your honk sounds like a sad trumpet!', 'Even pigeons have a national presence!'];
      const b = m.button('insult', { label: 'Insult the goose', cool: 1.3, when: () => m.far(g) < 22, run: () => { m.chat([['mack', MEAN[n++ % MEAN.length], { ms: 1500 }]], 0); rage = min(1, rage + .24); m.sfx('honk', { at: g.spot }); m.act(g, 'honk'); } }); m.goal('Insult Gerald. Then run to the van.', 'Keep him angry, not murderous'); m.mark(van, { r: 3 });
      m.each(dt => {
        rage = max(0, rage - dt * .055); m.meter('rage', { label: rage > .85 ? 'MURDEROUS' : rage > .3 ? 'Offended' : 'Losing interest', value: rage, tone: rage > .85 ? 'bad' : rage > .3 ? 'gold' : 'warn' }); bite -= dt;
        if ((t += dt) > .35) { t = 0; if (rage > .3) g.to(m.mine(), { speed: 1.8 + rage * 2.6, stop: .8 }); else if (rage < .16 && m.gap(g, m.v.lag) > 3) g.to(m.v.lag, { speed: 1 }); else g.halt?.(); }
        if (m.far(g) < 1.3 && rage > .3 && bite <= 0) { bite = 2; m.act(g, 'peck'); m.sfx('punch'); m.sfx('honk', { at: g.spot }); G.emit('hurt', { by: 'goose', amount: rage > .85 ? 12 : 5 }); m.cut.shake(.5); m.bark('prof', ['He\'s warming to you!', 'That\'s a love bite! Technically an assault!', 'Fascinating. He went for the wallet.'], 5); }
      });
      await m.until(() => m.gap(g, van) < 6 && m.far(van) < 7, { kind: 'lead', thing: g, to: VAN, press: () => b.press(), walkme: van }); m.meter('rage', null); b.off(); m.sfx('crash', { vol: .4 }); m.unmark(); await m.talk([['prof', 'He\'s in! Shut the door! SHUT THE DOOR!']]);
      const s = { ...van.spot }, y = van.yaw || 0; m.free(g, van); ['gerald', 'van'].forEach(m.drop); await m.hold(m.drive(s, y));
    },
    async m => {
      const G = m.game; m.music('chase'); let rage = .1, next = 6, answer = 0, wild = 0, duels = 0, won = 0; m.chat([['prof', 'If he honks, honk BACK. It\'s about dominance.'], ['prof', 'Chip\'s holding an open house at Union Square Park. Let\'s bring a guest.'], ['prof', 'The flat he is selling today is Nana\'s. Her curtains are still up.']]);
      const back = () => { if (answer <= 0) return; answer = 0; won++; rage = max(0, rage - .22); m.sfx('horn', { vol: .7 }); m.bark('prof', ['Yes! He respects you!', 'Ha! He blinked! Geese never blink!', 'You speak it beautifully.'], 3); }; const b = m.button('honk', { label: 'HONK BACK!', run: back, when: () => answer > 0 }), off = G.on('horn', e => e?.on !== false && back()); m.own({ free: off }); m.onBump = v => { rage = min(1, rage + min(.2, .04 + v * .012)); m.sfx('honk'); };
      m.each(dt => {
        rage = min(1, rage + dt * .006); m.meter('rage', { label: wild > 0 ? 'GERALD IS DRIVING' : answer > 0 ? 'HONK BACK!' : 'Goose temper', value: rage, tone: rage > .7 ? 'bad' : 'warn' });
        if (answer > 0 && (answer -= dt) <= 0) { rage = min(1, rage + .24); m.bark('prof', ['You let that slide? He\'ll never let you forget it.', 'He\'s eating the radio. He\'s eating the RADIO.'], 3); } if ((next -= dt) < 0 && wild <= 0) { next = 5 + random() * 5; answer = 1.9; duels++; m.sfx('honk'); m.sfx('honk', { rate: .8 }); }
        if (rage >= 1 && wild <= 0) { wild = 4.5; rage = .45; m.chat([['prof', 'He has the wheel! THE GOOSE HAS THE WHEEL!']], 0); } if (wild > 0) { wild -= dt; const c = G.session?.car; if (c && m.me.car && random() < dt * 9) { c.yawRate = (c.yawRate || 0) + (random() - .5) * 1.5; m.sfx('honk', { vol: .6, rate: .8 + random() * .5 }); } if (random() < dt * 14) m.props.toss('feather', 2, { x: G.me.x, y: G.ground(G.me.x, G.me.z) + 2.2, z: G.me.z }, { v: 3, up: 3, life: 3 }); }
      });
      const o = m.road(OPEN); await m.go(o.spot, { text: 'Drive Gerald to the open house', sub: 'Honk back when he honks', r: 11, slow: 5, car: true, leash: 2 }); b.off(); m.meter('rage', null); m.style = { score: duels ? won / duels : 1, label: 'Honk duels won', text: `${won} of ${duels}` }; m.v.open = o;
    },
    async m => {
      const { S } = m.cut, G = m.game, o = m.v.open || (m.v.open = m.road(OPEN)), side = m.open(m.off(o, o.width / 2 + 4, 0), .5), b = { spot: side, yaw: o.yaw + PI / 2 }; m.v.house = b;
      const chip = m.get('chip', () => m.actor('chip', m.off(b, 0, 3), o.yaw - PI / 2)), buyers = m.get('buyers', () => [0, 1, 2].map(i => m.actor(['clerk', 'jogger', 'clerk'][i], m.off(b, -1.8 + i * 1.7, .6)))), g = m.get('gerald', () => m.actor('goose', m.off(b, 0, -3.6))); buyers.forEach(a => a.face(chip.spot)); g.face(chip.spot);
      await m.scene(b, [
        S.close(chip, { t: 3, d: 2.1, music: 'comedy', act: () => m.act(chip, 'talk'), say: ['chip', 'It\'s ninety square feet, but it\'s ninety CURATED square feet.'] }),
        { from: { on: buyers[1], r: 1, u: 1.5, f: -2.2 }, look: { on: chip, u: 1.4 }, fov: 42, t: 2.2, say: ['chip', 'The shower IS the oven. Any questions?'] },
        { from: { on: g, r: .6, u: .3, f: 2.2 }, to: { on: g, r: .2, u: .5, f: 1.3 }, look: { on: g, u: .6 }, fov: 34, t: 1.8, music: 'tension', act: () => m.sfx('honk', { at: g.spot }) },
        S.close(chip, { side: -1, d: 1.35, t: 1.5, say: ['chip', 'Is that a goose?'] }),
      ]);
      buyers.forEach((a, i) => { a.to(m.off(b, (i - 1) * 9, -26), { speed: 3.6 }); m.act(a, 'cower'); }); chip.to(m.off(b, 14, 3), { speed: 3.4 }); m.sfx('crash');
      if (m.me.car) await m.hold(m.walk(m.off(b, -1.4, -4.6), b.yaw));
    },
    async m => {
      const G = m.game, b = m.v.house, g = m.get('gerald', () => m.actor('goose', m.off(b, 0, -3.6))), goons = [0, 1, 2, 3, 4].map(i => m.actor('goon', m.off(b, -7 + i * 3.4, i % 2 ? -9 : 6))); m.music('chase'); let target = null, t = 0;
      goons.forEach(a => { a.hp = Math.min(a.hp ?? 100, 100); }); const near = () => goons.filter(a => !a.down).sort((p, q) => m.far(p) - m.far(q))[0];
      const b1 = m.button('sic', { label: 'Sic \'em, Gerald', cool: .9, when: () => !!near() && m.far(near()) < 20, run: () => { target = near(); m.sfx('honk', { at: g.spot }); m.bark('mack', ['Gerald! He called you a DUCK!', 'Gerald! That one eats foie gras!', 'Gerald! Behind you! With the pillows!'], 2); } });
      m.each(dt => { if ((t += dt) < .25) return; t = 0; if (target && !target.down) { g.to(target.spot, { speed: 7.5, stop: .7, through: true }); if (m.gap(g, target) < 1.7) { m.strike(target, 60, 6); m.act(g, 'peck'); m.sfx('punch', { at: g.spot }); const p = m.here(target); m.props.toss('feather', 8, { x: p.x, y: G.ground(p.x, p.z) + 1.3, z: p.z }, { v: 5, up: 4, life: 3 }); if (target.down) { target = null; m.bark('goon', ['It\'s got TEETH! Why has it got TEETH?', 'Not the face! Okay, the face!', 'I\'m allergic to CONSEQUENCES!'], 3); } } } else if (m.gap(g, m.mine()) > 4) g.to(m.behind(2, 1), { speed: 4 }); });
      await m.brawl(goons, { text: 'Clear out Chip\'s security', sub: 'You have a goose. Use the goose.' }); b1.off(); await m.wait(.8); m.free(goons);
    },
    async m => {
      const { S } = m.cut, b = m.v.house, g = m.get('gerald', () => m.actor('goose', m.off(b, 0, 0))), prof = m.get('prof2', () => m.actor('prof', m.off(b, 1.6, -1.4))), k = m.get('k6', () => m.actor('mack', m.off(b, .7, -3))), usb = m.prop('usb', m.off(b, .1, -.8), { bob: .1, scale: 1.4 }); g.halt?.(); g.face(prof.spot); prof.face(g.spot); k.face(prof.spot); usb.hide(true);
      await m.scene(b, [
        S.two(g, prof, { d: 3.2, h: 1, t: 2.6, music: 'comedy', say: ['prof', 'Now, Gerald. The stick. Please.'] }),
        { from: { on: g, r: .8, u: .5, f: 1.8 }, look: { on: g, u: .5 }, fov: 34, t: 2.2, act: () => { m.sfx('honk', { at: g.spot, rate: .6 }); m.game.after(.8, () => { usb.hide(false); m.sfx('splash', { vol: .4 }); }); }, say: ['goose', 'HONK.'] },
        S.close(prof, { t: 2.8, act: () => m.act(prof, 'cheer'), say: ['prof', 'The deeds! And a parking ticket. And... is that a watch?'] }),
        S.close(prof, { side: -1, d: 1.4, t: 3.6, act: () => m.act(prof, 'talk'), say: ['prof', 'Here is Nana\'s. He signed it for her, and he spelled it with two T\'s. Nana Dott.'] }),
        S.over(prof, k, { t: 2.2, say: ['mack', 'So Fitzy never lost her the building.'] }), S.close(prof, { t: 2.2, say: ['prof', 'Fitzy never had it to lose.'] }),
        { from: { on: g, r: -.5, u: .4, f: 1.5 }, look: { on: g, u: .55 }, fov: 32, t: 1.8, act: () => m.act(g, 'honk'), say: ['goose', 'Honk.'] },
      ]);
    },
  ],
};

const RINK = zk(67, 390), ROUTE = [[67, 393], [215, 303], [353, 200], [362, 165], [192, -164], [150, -250], [95, -282]];
const zam = {
  id: 'zamboni', title: 'Zamboni Job', by: 'fitzy', icon: 'nitro', after: ['teaparty'], at: zk(60, 396), pitch: 'The slowest getaway in recorded history.', par: [230, 340], clean: [6, 14], pay: 4000, hard: 1.07, moral: 'Top speed: nine miles an hour. Then, briefly, ninety.',
  unlock: { id: 'zamboni', text: 'The Zamboni is yours. The parking is not.' },
  then: { id: 'after6', name: 'Prof', lines: [['prof', 'Fitzy asked me what Chip is using for money. Other people\'s. He is at MIT today to ask twelve investors for more.'], ['prof', 'Mack. I am marking final exams. One is practical.'], ['prof', 'It involves a drone, a dome, and a small crime. Come to the big lawn at MIT.']] },
  stages: [
    async m => {
      const { S } = m.cut, r = m.road(RINK), z = m.get('z', () => m.car(['slippery', 'truck'], r.spot, m.yawTo(r.spot, zk(215, 303)))), y = z.yaw || 0, b = { spot: r.spot, yaw: y }, f = m.get('f', () => m.actor('fitzy', m.open(m.off(b, 3.2, 1), .4))), k = m.get('k', () => m.actor('mack', m.open(m.off(b, 3.6, 3), .4))); f.face(k.spot); k.face(f.spot); m.v.b = b; m.dark('golden');
      await m.scene(b, [
        { from: [6, 1, 9], to: [4.6, 1.7, 7], look: { on: z, u: 1.6 }, fov: 42, t: 2.8, music: 'heist', say: ['fitzy', 'Chip hid cash in the ice machine. Fifty grand! Froze solid, the dumb bastard.'] },
        S.close(k, { t: 1.4, say: ['mack', 'Says who?'] }), S.close(f, { side: 1, t: 3.6, say: ['fitzy', 'Maureen. She saw him at two in the morning. In loafers. Pourin\' water on a box and bawlin\' his eyes out.'] }),
        S.close(k, { side: -1, t: 1.6, say: ['mack', 'So we melt it.'] }), S.close(f, { t: 2.6, act: () => m.act(f, 'shrug'), say: ['fitzy', 'No, we can\'t thaw it here. We take the whole Zamboni.'] }),
        S.two(f, k, { t: 2.4, say: ['fitzy', 'How fast? It\'s a fuckin\' Zamboni, Mack. Nine.'] }), S.close(f, { side: 1, t: 2.8, say: ['fitzy', 'It\'s exactly what I owe him. I\'m gonna pay the guy with his own money.'] }), S.close(f, { side: -1, d: 1.3, t: 2.2, say: ['fitzy', 'I wired in a red button. I was hammered. Do NOT touch the red button.'] }),
      ]);
      m.free(z, f, k); ['z', 'f', 'k'].forEach(m.drop); await m.hold(m.mount(['slippery', 'southie-smidge'])); await m.hold(m.drive(r.spot, y));
    },
    async m => {
      const G = m.game, cops = []; m.music('comedy'); let cuffs = 0, ice = 0, slipped = 0, odo = 0, last = { ...m.mine() }, talk = 9, t = 0, busy = false, wave = 3;
      m.each(() => { const c = G.session?.car; if (c && c.vx > 4.4) c.vx = 4.4; });
      const flood = () => { const p = m.behind(4.5), q = m.pool(p, { colour: '#d9f3ff', r: 3.4, opacity: .75 }); q.at = p; ice = 1; m.sfx('splash', { vol: .5 }); let hit = 0; for (const c of cops) if (!c.down && !c.slip && (m.gap(c, p) < 5 || m.far(c) < 5.6)) { c.slip = 4; hit++; const h = m.here(c), a = random() * 6; c.knock ? c.knock(sin(a), cos(a), 5) : c.halt?.(); } if (hit) { slipped += hit; m.sfx('punch'); m.bark('cop', ['WHO MOPS A STREET?', 'My hip! My good hip!', 'It\'s very smooth! I\'ll give \'em that!'], 3); } G.after(12, () => q.free()); };
      m.button('flood', { label: 'Flood it', run: flood, cool: 2.2 }); m.goal('Escape', 'Nine miles an hour. Flood the road, or keep him talking.'); m.chat([['duggan', 'STOP! Police! Pull over!'], ['duggan', 'I\'m not even running, kid. I\'m WALKING. I\'m having a sandwich.']], .8);
      const BANTER = [['duggan', 'Where you headed, kid?', ['"Florida."', '"Is it warm in jail?"', '"This is a parade."'], ['You\'ll be there by spring.', 'Radiator\'s broke. You\'d hate it.', 'Ma\'am, get your kids out of the parade!']], ['duggan', 'Want half this sandwich?', ['"What kind?"', '"I\'m driving."', '"Is this a trap?"'], ['Tuna.', 'Barely.', 'It\'s tuna, so. Kinda.']]], STALL = [[0, .1, .4], [.4, 0, .15]]; let bi = 0;
      const add = d => { const c = m.actor(cops.length ? 'cop' : 'duggan', m.behind(d, cops.length % 2 ? 2.4 : -2.4), G.me.yaw, { exact: true }); cops.push(c); }; add(5); add(8);
      m.each(dt => {
        const p = m.mine(); odo += m.gap(p, last) < 20 ? m.gap(p, last) : 0; last = p; if ((wave -= dt) < 0 && cops.length < 6) { wave = 14; add(11); }
        if ((t += dt) > .4) { t = 0; cops.forEach((c, i) => { if (c.slip > 0) { c.slip -= .4; return; } const s = m.behind(-1 + (i >> 1) * 2.2, i % 2 ? 2.7 : -2.7); c.to(s, { speed: m.far(c) > 7 ? 3.6 : 2.3, stop: .8 }); }); }
        const close = cops.filter(c => !(c.slip > 0) && m.far(c) < 3.6).length; cuffs = clamp(cuffs + (close ? dt * (busy ? .01 : .05) * close * m.ease : -dt * .12), 0, 1); m.meter('cuffs', { label: 'Handcuffs', value: cuffs, tone: cuffs > .6 ? 'bad' : 'warn' }); if (cuffs >= 1 && !m.bot) m.fail('Arrested at walking pace. They had to slow down.', 'duggan');
        if ((talk -= dt) < 0 && !busy && bi < BANTER.length && !m.bot) { busy = true; const worth = STALL[bi], [w, q, o, a] = BANTER[bi++]; m.choose(w, q, o).then(n => { cuffs = max(0, cuffs - worth[n]); if (worth[n] > .3) cops.forEach(c => { c.slip = 5; c.halt?.(); }); return m.talk([[w, a[n]]]); }).catch(() => {}).finally(() => { busy = false; talk = 14; }); }
      });
      const mid = m.path('zakim', ROUTE.slice(1, 3)); m.mark(mid[0], { r: 5 }); await m.until(() => odo > 170 || m.far(mid[0]) < 14, { kind: 'go', spot: mid[0], r: 12, car: true }); m.meter('cuffs', null); m.v.slip = slipped;
      await m.talk([['fitzy', 'Okay. Okay, there\'s nine of them now. Mack?'], ['fitzy', 'Touch the red button.']]); let hot = false; const rb = m.button('red', { label: 'THE RED BUTTON', run: () => { hot = true; } }); await m.until(() => hot, { kind: 'press', press: () => rb.press() }); rb.off(); m.free(cops);
    },
    async m => {
      const G = m.game, c0 = G.session?.car; m.music('chase'); m.sfx('boost'); m.sfx('boom', { vol: .5 }); G.mods.ui?.flash?.('#7fe3ff'); m.chat([['fitzy', 'HOLY SHIIIIIIIIIIIIIIT'], ['fitzy', 'IT\'S GOT NO BRAKES! IT NEVER NEEDED BRAKES!'], ['duggan', 'I dropped my sandwich.']], .3); void c0; let fuel = 26, puff = 0;
      const kick = m.each(dt => { const c = G.session?.car; if (!c || !m.me.car) return; fuel -= dt; if (fuel > 0 && c.vx < 27 && c.vx > -1) c.vx += dt * 13; m.meter('nitro', fuel > 0 ? { label: 'Nitro', value: fuel / 26, tone: 'gold' } : null); if ((puff -= dt) < 0 && c.vx > 12) { puff = .32; const q = m.pool(m.behind(3.4), { colour: '#d9f3ff', r: 1.7, opacity: .6 }); G.after(5, () => q.free()); } });
      const pts = m.path('zakim', ROUTE).slice(2); for (const [i, p] of [pts[0], pts[2], pts[4]].entries()) await m.go(p, { text: 'Hold on', sub: i < 2 ? 'Cross the North Washington Street Bridge' : 'City Square. Somehow stop.', r: i < 2 ? 20 : 15, car: true, leash: 1.5 }); kick(); m.meter('nitro', null); const c = G.session?.car; if (c) { c.vx *= .35; } await m.wait(.6);
    },
    async m => {
      const { S } = m.cut, y = m.me.yaw - m.here(m.mine()).turn, b = { spot: m.mine(), yaw: y }, f = m.get('f', () => m.actor('fitzy', m.open(m.off(b, 2.9, 3.6), .4))), k = m.get('k', () => m.actor('mack', m.open(m.off(b, 3.5, 5.4), .4))), cr = m.prop('crate', m.off({ spot: f.spot }, .7, .9)); f.face(k.spot); k.face(f.spot);
      await m.scene(b, [
        { from: [7, 1.2, 8.6], to: [5.6, 1.6, 7.2], look: { on: f, u: 1.2 }, fov: 42, t: 2.6, music: 'comedy', act: () => m.sfx('glass', { vol: .5 }), say: ['fitzy', 'It\'s thawing! Fifty grand! I can see the green!'] },
        { from: { on: cr, r: .8, u: 1.5, f: 1.7 }, look: { on: cr, u: .3 }, fov: 36, t: 2, say: ['fitzy', 'That\'s... coupons.'] }, S.close(f, { t: 2.6, act: () => m.act(f, 'hands'), say: ['fitzy', 'Fifty grand in beer coupons. Expired in 1998.'] }),
        S.close(k, { t: 1.5 }), S.close(f, { side: -1, d: 1.35, t: 2.6, say: ['fitzy', 'He froze GARBAGE, Mack. Rich people got shit for brains.'] }),
        S.close(k, { side: -1, t: 2.4, say: ['mack', 'If that\'s his savings, he isn\'t rich.'] }), S.close(f, { t: 3, say: ['fitzy', 'Then what\'s he buying Nana\'s building WITH?'] }),
      ]);
    },
  ],
};

const LAWN = kd(-196, 384), DOME = kd(-251.9, 270), TOP = 51.4;
const exam = {
  id: 'finalexam', title: 'Final Exam', by: 'prof', icon: 'camera', after: ['fowlplay', 'zamboni'], at: LAWN, pitch: 'Put a hot tub on a famous dome. For science.', par: [240, 380], clean: [6, 14], pay: 5000, hard: 1.12, tod: 'golden', moral: 'Peer reviewed. The peers were drunk.',
  unlock: { id: 'drone', text: 'Prof says keep the drone. Prof can\'t find the drone.' },
  then: { id: 'after7', name: 'Nana Dot', lines: [['dot', 'Mack, sweetheart. Do you like art?'], ['dot', 'There\'s a painting. It\'s worth two hundred grand. It\'s only a little bit stolen.'], ['dot', 'It would pay what Fitzy owes. He thinks I don\'t know about that. Let him think it.']] },
  stages: [
    async m => {
      const { S } = m.cut, at = m.open(LAWN, .6), y = m.yawTo(at, DOME), b = { spot: at, yaw: y }; m.v.b = b; m.dark('golden'); const prof = m.get('prof', () => m.actor('prof', m.off(b, 1.4, 3))), k = m.get('k', () => m.actor('mack', m.off(b, -.2, 1.4))), tub = m.get('tub', () => m.prop('tub', m.off(b, 9, 12))), chip = m.get('chip', () => m.actor('chip', m.off(b, 9, 12), 0, { exact: true, hold: '' })), kids = m.get('kids', () => [0, 1, 2].map(i => m.actor(['jogger', 'clerk', 'jogger'][i], m.off(b, -4 - i * 1.2, 5 + i * .8)))); m.act(chip, 'sit'); prof.face(k.spot); k.face(prof.spot); kids.forEach(a => a.face(prof.spot));
      await m.scene(b, [
        { from: [1, 2, -9], to: [1, 1.7, -4], look: [0, 9, 60], lookTo: [.6, 2.4, 20], fov: 50, t: 3, music: 'heist', say: ['prof', 'Every year the students put something on the Great Dome.'] },
        S.close(prof, { t: 2.6, act: () => m.act(prof, 'talk'), say: ['prof', 'A police car. A cow. A working telephone box. Amateurs.'] }),
        { from: [6, 1.6, 7], to: [6.8, 1.5, 8.4], look: { on: tub, u: 1 }, fov: 42, t: 3.4, music: 'comedy', say: ['prof', 'Chip is giving a talk here today. He is napping before it. In his spa.'] },
        S.close(k, { t: 1.8, say: ['mack', 'He brought a hot tub to a university?'] }), S.close(prof, { t: 3.4, say: ['prof', 'It is in his contract. The investors are in the hall. I would like them to meet him from below.'] }),
        S.two(prof, k, { t: 2.4, say: ['prof', 'You will find the drone lifts four hundred kilos. I wonder why.'] }), S.close(prof, { side: -1, d: 1.3, t: 1.8, say: ['prof', 'Begin.'] }),
      ]);
      m.free(k); m.drop('k');
    },
    async m => { await lift(m, { name: 'cone', item: m.off(m.v.b, -7, 14), scale: 3, load: .2, text: 'Practice: put the giant cone on the dome', chat: [['prof', 'A warm-up. One cone. One dome.'], ['prof', 'Up, forward, and gently down. Like a soufflé. In reverse.']], done: 'Lovely. The dome is now a unicorn.', wake: false }); },
    async m => { await lift(m, { name: 'tub', item: m.off(m.v.b, 9, 12), scale: 1, load: 1, text: 'Now the hot tub. With Chip in it.', chat: [['prof', 'Gently! He is a light sleeper. It\'s the guilt.']], done: 'A-minus. You blocked my view of the river.', wake: true }); },
    async m => {
      const { S } = m.cut, G = m.game, b = m.v.b; if (G.state.fly) { G.host.fly(false); G.state.fly = false; } await m.hold(m.walk(m.off(b, -1.2, 0), b.yaw)); const d = m.here(DOME), tub = m.has('tub') || m.prop('tub', DOME, { y: TOP }), prof = m.get('prof', () => m.actor('prof', m.off(b, 1.4, 3))), kids = m.get('kids', () => [0, 1, 2].map(i => m.actor(['jogger', 'clerk', 'jogger'][i], m.off(b, -3 - i, 4)))); void tub; kids.forEach(a => m.act(a, 'cheer')); prof.face(DOME); const up = [0, TOP + 1, m.gap(b, DOME)]; void d;
      await m.scene(b, [
        { from: [up[0] + 9, TOP + 3.4, up[2] - 11], to: [up[0] + 7, TOP + 2.6, up[2] - 8], look: [up[0], TOP + .8, up[2]], fov: 44, free: true, t: 3, music: 'comedy', say: ['chip', 'Mmm. Lovely breeze. Alexander, more bubbles.'] },
        { from: [up[0] - 4, TOP + 2, up[2] - 5], look: [up[0], TOP + .9, up[2]], fov: 40, free: true, t: 2.4, say: ['chip', 'Alexander? Why is the spa... round?'] },
        S.close(prof, { side: -1, t: 3, say: ['prof', 'There go the investors. One of them stopped to take a picture.'] }),
        S.close(prof, { t: 2.6, act: () => m.act(prof, 'cheer'), say: ['prof', 'A-MINUS! Class dismissed!'] }),
        { from: [up[0] + 26, TOP + 16, up[2] - 34], to: [up[0] + 44, TOP + 26, up[2] - 60], look: [up[0], TOP, up[2]], fov: 46, free: true, t: 3.4, say: ['chip', 'ALEXANDERRRRRR!'] },
      ]);
    },
  ],
  end: m => { const G = m.game; if (G.state.fly) { G.host.fly(false); G.state.fly = false; } },
};
async function lift(m, { name, item, scale, load, text, chat, done, wake }) {
  const G = m.game, thing = m.get('lift-' + name, () => m.has('tub') && name === 'tub' ? m.has('tub') : m.prop(name, item, { scale })), sleeper = name === 'tub' ? m.has('chip') : null; m.music(wake ? 'tension' : 'heist');
  if (m.me.car) await m.hold(m.walk(m.off(m.v.b, 0, 0), m.v.b.yaw)); if (!G.state.fly) { G.host.fly(true); } await m.wait(.2); G.state.fly = true; if (!m.bot) G.state.alt = max(G.state.alt || 0, 9); m.toast('Drone. Sticks to fly, look down to aim.', { icon: 'camera' });
  let on = false, sleep = 1, was = null, y = 0, gust = 0, pull = 0; const alt = () => G.camera.position.y; m.chat(chat); m.goal('Fly over the ' + (wake ? 'hot tub' : 'cone'), 'Low, then hook it'); m.mark(item, { r: 3, tall: 9 });
  const hook = m.button('hook', { label: 'Hook it', run: () => { on = true; m.sfx('buy'); if (sleeper) { m.free(sleeper); m.drop('chip'); } }, when: () => !on && m.far(item) < 9 && alt() - G.ground(G.me.x, G.me.z) < 26 }); await m.until(() => on, { kind: 'fly', spot: item, alt: 12, press: () => hook.press() }); hook.off();
  m.goal(text, 'Hover over the top of the dome'); m.mark(DOME, { r: 5 }); let dropped = false; const p = { x: G.me.x, z: G.me.z, v: 0 };
  const rel = m.button('drop', { label: 'Lower away', run: () => { dropped = true; }, when: () => on && m.far(DOME) < 8 && alt() > TOP + 2 && alt() < TOP + 24 });
  m.each(dt => {
    if (!on || dropped) return; const me = G.me, sp = hypot(me.x - p.x, me.z - p.z) / max(dt, .001), jerk = abs(sp - p.v) / max(dt, .001); p.x = me.x; p.z = me.z; p.v += (sp - p.v) * min(1, dt * 5); gust += dt; pull += ((load * p.v * .14) - pull) * min(1, dt * 3); y = alt() - 5.2 * (wake ? 1 : .8);
    const d = 6.5, fx = sin(me.yaw), fz = -cos(me.yaw); thing.mesh.position.set(me.x + fx * d - fx * pull, max(G.ground(me.x, me.z), y) + sin(gust * 2) * .1, me.z + fz * d - fz * pull); thing.mesh.rotation.set(cos(gust * 1.7) * .05 * load + pull * .06, -me.yaw, sin(gust * 2.1) * .06 * load);
    if (wake) { const calm = p.v < 9 ? .05 : -.02 * (p.v - 9) * m.ease; sleep = clamp(sleep + (calm - (jerk > 60 ? .1 : 0)) * dt, 0, 1); m.meter('sleep', { label: sleep < .4 ? 'Chip is stirring' : 'Chip is asleep', value: sleep, tone: sleep < .4 ? 'bad' : 'gold' }); if (p.v > 12) m.bark('chip', ['Mmf. Alexander. Turn off the wind.', 'No, Mother. I AM using a coaster.', 'Sell. Sell the orphans. Zzz.'], 5); if (sleep <= 0 && !m.bot) m.fail('Chip woke up, screamed, and paid the invoice.', 'chip'); }
    if (was === null) was = 1;
  });
  await m.until(() => dropped, { kind: 'fly', spot: DOME, alt: TOP + 9, press: () => rel.press() }); rel.off(); m.meter('sleep', null); const h = m.here(DOME); let k = 0; const a = { x: thing.mesh.position.x, y: thing.mesh.position.y, z: thing.mesh.position.z }; m.sfx('whoosh');
  await m.until(dt => { k = min(1, k + dt * 1.1); const e = k * k * (3 - 2 * k); thing.mesh.position.set(a.x + (h.x - a.x) * e, a.y + (TOP - a.y) * e, a.z + (h.z - a.z) * e); return k >= 1; }); thing.mesh.rotation.set(0, thing.yaw || 0, 0); m.sfx('punch'); m.sfx('cheer'); m.v.sleep = sleep; if (wake) m.style = { score: sleep, label: 'Chip\'s sleep', text: Math.round(sleep * 100) + '%' }; m.unmark(); await m.talk([['prof', done]]);
}

export const TWO = [tea, goose, zam, exam];

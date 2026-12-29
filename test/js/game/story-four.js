import { clamp, pick } from './story-kit.js';
import { NANA } from './story-one.js';

const { PI, abs, sin, cos, max, min, random, hypot, floor } = Math;
const fw = (x, z) => ({ k: 'fenway', x, z }), bb = (x, z) => ({ k: 'backbay', x, z }), ne = (x, z) => ({ k: 'northend', x, z }), ch = (x, z) => ({ k: 'charlestown', x, z });

const RIDE = [ne(52, 176), ne(-93, 103), ne(-100, -25), ne(-147, 4), ne(-237, 91), ne(-288, 76), ne(-380, -99), ch(-270, 526), ch(-321, 486), ch(-198, 373), ch(-251, 258), ch(-297, 206), ch(-351, 152), ch(-259, -23), ch(-206, 5)];
const horseplay = {
  id: 'horseplay', title: 'Horse Play', by: 'fitzy', icon: 'run', after: ['duckhunt'], at: ne(66, 190), pitch: 'Midnight ride. You get a bicycle. He gets a horse.', par: [260, 380], clean: [10, 22], pay: 9500, hard: 1.2, tod: 'night', moral: 'The condos are coming. You told everyone. At one in the morning.',
  unlock: { id: 'tricorn', text: 'Paul gave you his spare hat. It has been sneezed in.' },
  then: { id: 'after11', name: 'Fitzy', lines: [['fitzy', 'The board told him to go fuck himself! In writing! He cried on the lady who types!'], ['fitzy', 'Then he walked outside and bought every hot dog stand on Jersey Street.']] },
  stages: [
    async m => {
      const { S } = m.cut, G = m.game, at = m.road(ne(52, 176)), y = m.yawTo(at.spot, ne(-93, 103)), b = { spot: at.spot, yaw: y }; m.v.b = b; m.dark(); const n = m.v.n || (m.v.n = 2 + floor(random() * 4)), paul = m.get('paul', () => m.actor('redcoat', m.off(b, 2.2, 1.4))), f = m.get('f', () => m.actor('fitzy', m.open(m.off(b, -3.4, 2.4), .4))), k = m.get('k', () => m.actor('mack', m.off(b, -1.4, 1.6))), h = m.get('nag', () => m.actor('horse', m.off(b, 3.8, 0), y, { exact: true })); paul.face(k.spot); k.face(paul.spot); f.face(paul.spot); void h;
      const bike = m.get('bike', () => m.car(['hub-cycle'], m.off(b, -2.4, -1.6), y)), mop = m.get('mop', () => m.prop('mop', m.off(b, -2.4, -.85), { yaw: y, y: .55 }));
      const lamps = m.get('lamps', () => Array.from({ length: n }, (_, i) => m.prop('lantern', ne(66.5 - (i % 3) * 1.8, 193.6 + (i % 3) * 1.4), { y: 37.2 + (i / 3 | 0) * 2.7, glow: .75, hue: '#ff9a35', scale: 2.8 })));
      await m.scene(b, [
        S.close(paul, { t: 2.8, d: 2, music: 'comedy', act: () => m.act(paul, 'talk'), say: ['paul', 'Paul Severe. No relation. Well. Some relation. It\'s complicated.'] }),
        S.two(paul, k, { t: 2.8, say: ['paul', 'Every year I ride to Bunker Hill. Every year, nobody beats me.'] }), S.close(f, { t: 2.2, act: () => m.act(f, 'point'), say: ['fitzy', 'Has anybody ever RACED you?'] }), S.close(paul, { side: -1, t: 1.6, say: ['paul', 'They\'re welcome to.'] }),
        S.close(k, { side: 1, t: 1.6, say: ['mack', 'Why are we racing him?'] }), S.close(f, { t: 4, act: () => m.act(f, 'talk'), say: ['fitzy', 'He goes past every house on the list and he wakes them all up. The board votes at nine. Nobody reads what they sign at one in the morning.'] }),
        S.close(f, { side: -1, t: 2.8, say: ['fitzy', 'Beat him, and yell at the houses. Six signatures stops the condos.'] }), S.close(f, { d: 1.35, t: 1.3, act: () => m.act(f, 'cheer'), say: ['fitzy', 'And I got you a horse!'] }), { from: { on: mop, r: -2.6, u: 1.3, f: 3.3, flat: true }, to: { on: mop, r: -1.8, u: 1.4, f: 2.5, flat: true }, look: { on: mop, u: 1.15, flat: true }, fov: 40, t: 2.4, act: () => m.sfx('neigh'), say: ['fitzy', 'It\'s a bike. I taped a mop on it.'] },
        { free: true, pos(k, out) { const p = m.here(ne(66, 194)), q = m.here(b), d = Math.hypot(q.x - p.x, q.z - p.z) || 1, l = 34 - k * 7; out.set(p.x + (q.x - p.x) / d * l, G.ground(p.x, p.z) + 25 + k * 7, p.z + (q.z - p.z) / d * l); }, aim(out) { const p = m.here(ne(66, 194)); out.set(p.x, G.ground(p.x, p.z) + 38, p.z); }, fov: 40, t: 3.4, music: 'tension', say: ['paul', 'Count the lanterns. One if by land. Two if by sea. More is a typo.'] },
      ], { face: y }); void lamps;
      m.free(k, f, paul, h, bike, mop); ['k', 'f', 'paul', 'nag', 'bike', 'mop'].forEach(m.drop); await m.hold(m.mount(['mop-bike', 'hub-cycle'])); await m.hold(m.drive(b.spot, y));
      const o = [n - 1, n, n + 1], i = await m.choose('paul', 'How many lanterns did you count?', o.map(String)); m.v.start = m.bot || o[i] === n; await m.talk([['paul', m.v.start ? 'Correct! Drat. You get a head start.' : 'WRONG! I get the head start! Hyah!']]);
    },
    async m => {
      const G = m.game, b = m.again && m.v.half?.b || m.v.b, paul = m.get('p2', () => m.actor('redcoat', m.off(b, 2.6, 0), b.yaw, { exact: true })), nag = m.get('n2', () => m.actor('horse', m.off(b, 2.6, 0), b.yaw, { exact: true })); m.music('chase'); m.act(paul, 'ride'); try { nag.carry ? nag.carry(paul) : (paul.mount || nag.mount)?.call(paul.mount ? paul : nag, paul.mount ? nag : paul); } catch {}
      const half = m.again && m.v.half; let leg = half ? 8 : 1, done = false, wait = m.v.start ? 4 : 0, sign = half ? half.sign : 0, t = 0, rest = 0; const houses = [ne(-93, 103), ne(-98, 20), ne(-190, 48), ch(-300, 500), ch(-225, 316), ch(-340, 140)].map(p => { const r = m.road(p); return { s: r.spot, on: true }; });
      const total = i => { let d = m.gap(i < RIDE.length ? RIDE[i] : RIDE.at(-1), nag); for (let j = i; j < RIDE.length - 1; j++) d += m.gap(RIDE[j], RIDE[j + 1]); return d; }; let mine = half ? 8 : 1; const myLeft = () => { while (mine < RIDE.length - 1 && m.far(RIDE[mine]) < 26) mine++; let d = m.far(RIDE[mine]); for (let j = mine; j < RIDE.length - 1; j++) d += m.gap(RIDE[j], RIDE[j + 1]); return d; };
      const yell = () => { const h = houses.find(q => q.on && m.far(q.s) < 26); if (!h) return; h.on = false; sign++; m.sfx('horn', { vol: .4 }); m.sfx('cheer', { at: h.s, vol: .4 }); const p = m.here(h.s); m.props.toss('paper', 6, { x: p.x, y: G.ground(p.x, p.z) + 6, z: p.z }, { v: 5, up: 3, life: 5, scale: 1.6 }); m.chat([['mack', 'THE CONDOS ARE COMING!', { ms: 1300 }], ['neighbour', pick(['I\'ll sign anything! Shut UP!', 'It\'s ONE in the MORNING!', 'Is it granite countertops?! NOOO!', 'My baby JUST went down!', 'Signed! Now go bother Medford!', 'Put my husband down too! He\'s deaf!'])]], 0); };
      const steed = m.prop('mop', m.behind(-.8), { y: .55 }); m.each(() => steed.move(m.behind(-.8), G.me.yaw - G.here(m.mine()).turn));
      const y = m.button('yell', { label: 'YELL AT HOUSES', cool: .8, run: yell, when: () => houses.some(q => q.on && m.far(q.s) < 26) });
      m.each(dt => {
        if (wait > 0) { wait -= dt; return; } if ((t += dt) < .3) return; t = 0; if (done) { m.meter('race', null); return; } const left = done ? 0 : total(leg), me = myLeft(), ahead = me - left; if (!done && m.gap(nag, RIDE[leg]) < 9) { leg++; if (leg >= RIDE.length) { done = true; if (!m.bot) m.fail('Paul won. He\'s doing the poem. All of it.', 'paul'); return; } }
        if (!done) nag.to(RIDE[leg], { speed: clamp(10.5 - ahead * .035, 6.5, 13) * (.6 + .4 * m.ease), through: true }); m.meter('race', { label: ahead > 0 ? `Paul is ${Math.round(ahead)} m ahead` : `You lead by ${Math.round(-ahead)} m`, value: clamp(1 - me / 1900, 0, 1), tone: ahead > 0 ? 'bad' : 'gold' });
        if (m.far(nag) < 16 && (rest -= .3) < 0) { rest = 9; m.bark('paul', ['On your LEFT! That\'s how we said it in 1775!', 'Your horse has a flat tyre!', 'I have been training since BIRTH!', 'Listen, my children, and EAT MY DUST!'], 8); }
      });
      if (half) { await m.hold(m.drive(b.spot, b.yaw)); m.chat([['fitzy', 'Okay, from the bridge. He stopped to tell a parking meter about 1775.']]); } const need = 3, sub = () => sign < need ? `Yell at the houses. ${sign} signed, you need ${need}` : `${sign} of 6 signed`; const gates = [RIDE[2], RIDE[5], ch(-300, 512), RIDE[10], RIDE[13]]; for (const [i, g] of gates.entries()) { if (half && i < 3) continue; await m.go(g, { text: 'Beat Paul to Bunker Hill', sub: sub(), r: 24, leash: 2 }); if (i === 2) { const r = m.road(RIDE[8]); m.v.half = { sign, b: { spot: r.spot, yaw: m.yawTo(r.spot, RIDE[9]) } }; } } await m.go(RIDE.at(-1), { text: 'Beat Paul to Bunker Hill', sub: sub(), r: 13, leash: 2 }); y.off(); m.meter('race', null);
      if (done && !m.bot) m.fail('Paul won. He\'s doing the poem. All of it.', 'paul'); if (sign < need && !m.bot) {
        done = true; nag.halt?.(); m.chat([['paul', 'I do not lose until I have finished the poem. LISTEN, my children...'], ['fitzy', 'It\'s a long fuckin\' poem! Go bang on some doors before he\'s done!']]); const c = m.clock(95, 'The poem ends in', 'He finished the poem. People clapped. Nobody signed.', 'paul');
        for (const p of [ch(-259, -23), ch(-340, 100), ch(-297, 206)].slice(0, need - sign)) { const s = m.road(p).spot; await m.go(s, { text: 'Wake up one more house', sub: sub(), r: 14, slow: 12 }); houses.push({ s, on: true }); yell(); } c.off();
      } m.style = { score: sign / 6, label: 'Signatures', text: `${sign} of 6` }; m.v.sign = sign; m.free(paul, nag); m.check(); await m.wait(.05);
    },
    async m => {
      const { S } = m.cut, r = m.road(m.mine()), b = { spot: r.spot, yaw: r.yaw }, side = r.width / 2 + 1.8, paul = m.get('p3', () => m.actor('redcoat', m.open(m.off(b, side, 1), .4))), h = m.get('n3', () => m.actor('horse', m.open(m.off(b, side + 1.6, -1), .6), b.yaw)), k = m.get('k3', () => m.actor('mack', m.open(m.off(b, side - .4, 3), .4))), f = m.get('f3', () => m.actor('fitzy', m.open(m.off(b, side + 1.2, 3.4), .4))); paul.face(k.spot); k.face(paul.spot); f.face(paul.spot); void h;
      await m.scene({ spot: paul.spot, yaw: 0, at: paul.spot }, [
        S.close(paul, { t: 2.4, music: 'comedy', act: () => m.act(paul, 'hands'), say: ['paul', 'Beaten. By a mop.'] }), S.two(paul, k, { t: 2.6, say: ['paul', 'Two hundred and fifty years of family honor. A MOP.'] }), S.close(f, { t: 2.6, act: () => m.act(f, 'cheer'), say: ['fitzy', `${m.v.sign || 6} signatures! One of 'em's a dog! It still counts!`] }), ...((m.v.sign || 6) < 6 ? [S.close(f, { side: 1, d: 1.35, t: 2.6, say: ['fitzy', 'And Nana got the rest at cards. She was winning. They\'d sign anything.'] })] : []), S.close(k, { side: -1, t: 1.4, say: ['mack', 'So Nana stays?'] }), S.close(f, { side: -1, t: 2.8, say: ['fitzy', 'Nana stays. He can\'t build a fuckin\' birdhouse. I\'m gonna go wake her up.'] }), S.close(paul, { side: -1, d: 1.35, t: 2.2, say: ['paul', 'Same time next year?'] }),
      ]);
    },
  ],
};

const JERSEY = fw(-60, -190);
const monster = {
  id: 'greenmonster', title: 'Green Monster', by: 'fitzy', icon: 'person', after: ['molasses', 'horseplay'], at: fw(-60, -184), pitch: 'Chip bought the hot dogs. The mascot would like a word.', par: [230, 340], clean: [6, 14], pay: 12000, hard: 1.25, moral: 'It takes a village to drop a lobster.',
  unlock: { id: 'mascot', text: 'Lorenzo the lobster will wave at you forever now.' },
  then: { id: 'after12', name: 'Nana Dot', lines: [['dot', 'It\'s Christmas Eve, Mack. He\'s at the top of the Prudential.'], ['dot', 'The board said no and he hired a wrecking ball anyway. Midnight. So he\'s leaving before it does.'], ['dot', 'He\'s having a PARTY. Bring everybody. Bring the goose.']] },
  stages: [
    async m => {
      const { S } = m.cut, r = m.road(JERSEY), b = { spot: r.spot, yaw: r.yaw }; m.v.b = b; m.dark('sunset'); const f = m.get('f', () => m.actor('fitzy', m.off(b, 1, 2))), g = m.get('green', () => m.actor('mascot', m.off(b, -.4, 4.2))), k = m.get('k', () => m.actor('mack', m.off(b, -1.2, 1.4))), gs = m.get('gs', () => [0, 1, 2, 3].map(i => m.actor('goon', m.off(b, -2.6 + i * 1.7, 13)))); f.face(g.spot); g.face(f.spot); k.face(g.spot); gs.forEach(a => a.face(g.spot));
      await m.scene(b, [
        { from: [3.4, 1, -3], to: [2.4, 1.5, -1.8], look: { on: g, u: 1.6 }, fov: 44, t: 2.8, music: 'comedy', act: () => m.act(g, 'talk'), say: ['fitzy', 'Mack, this is Lorenzo. He\'s a method lobster. He doesn\'t talk.'] },
        S.close(g, { t: 2, h: 1.7, d: 3, act: () => m.act(g, 'shrug') }), S.close(f, { t: 2.8, say: ['fitzy', 'Chip bought the hot dog stands. It\'s quinoa now. I paid eleven bucks for hot birdseed.'] }),
        S.close(k, { t: 1.6, say: ['mack', 'What\'s that asshole want with hot dogs?'] }), S.close(f, { side: -1, t: 3.6, say: ['fitzy', 'He can\'t have the houses, so he\'s taking everything else we like. Eleven years this lobster worked here. They replaced him.'] }),
        { from: [0, 1.5, 5], to: [0, 1.4, 7], look: [0, 1.5, 13], fov: 42, t: 2.2, music: 'tension', act: () => gs.forEach(a => m.act(a, 'cheer')), say: ['goon', 'It\'s gluten-forward! Respect the BOWL!'] }, S.close(g, { side: -1, d: 2.7, h: 1.7, t: 1.6, act: () => m.act(g, 'punch') }),
      ]);
      m.free(k); m.drop('k'); await m.hold(m.walk(m.off(b, -1.2, 1.4), b.yaw));
    },
    async m => {
      const G = m.game, b = m.v.b, green = m.get('green', () => m.actor('mascot', m.off(b, -.4, 4))), gs = m.get('gs', () => [0, 1, 2, 3].map(i => m.actor('goon', m.off(b, -2.6 + i * 1.7, 13)))); m.music('chase'); let t = 0; const down = () => gs.filter(a => a.down).length;
      const aid = m.each(dt => { if ((t += dt) < .5) return; t = 0; const g = gs.filter(q => !q.down).sort((p, q) => m.gap(p, green) - m.gap(q, green))[0]; if (!g) return; if (m.gap(g, green) > 1.9) green.to(g.spot, { speed: 3.4, stop: 1.4 }); else if (random() < .35) { m.act(green, 'punch'); m.strike(g, 30, 4); m.sfx('punch', { at: g.spot }); } });
      const fight = m.brawl(gs, { text: 'Fight the quinoa guys', sub: 'The lobster is on your side' }); fight.catch(() => {}); await m.until(() => down() >= 2, { kind: 'brawl', list: gs.slice(0, 2), hit: a => m.strike(a, 9999) }); aid();
      m.music('comedy'); m.sfx('horn', { vol: .4 }); gs.forEach(a => { if (!a.down) { a.mind?.end?.(); a.halt?.(); m.act(a, 'dance'); } }); m.act(green, 'dance'); m.hush(); m.chat([['organist', 'Ladies and gentlemen! Please stop punching for the stretch!'], ['goon', 'Oh! The stretch! Truce! TRUCE!']], .1); await stretch(m, gs, green);
      m.music('chase'); m.chat([['goon', 'That was beautiful. ANYWAY.']]); gs.forEach(a => { if (!a.down) { m.act(a, 'idle'); G.mods.cast?.brawl?.(a, { fists: true }); } }); gs.push(m.actor('goon', m.off(b, 3, 15)), m.actor('goon', m.off(b, -3, 15))); await m.brawl(gs, { text: 'Resume the fight', sub: 'Stretch is over' }); await m.wait(.6); m.free(gs); m.drop('gs');
    },
    async m => {
      const { S } = m.cut, G = m.game, b = m.v.b, green = m.get('green', () => m.actor('mascot', m.off(b, -1, 3))), f = m.get('f', () => m.actor('fitzy', m.off(b, 2.4, 1))), cod = m.get('cod', () => m.actor({ like: 'mascot', key: 'megaclaw', name: 'Megaclaw', size: 1.55, hp: 100 }, m.off(b, 0, 12))); cod.face(m.mine()); green.face(cod.spot); cod.tough = true;
      await m.scene(b, [{ from: [1.6, .6, 6.4], to: [1.2, .9, 7.4], look: { on: cod, u: 2 }, fov: 46, t: 2.8, music: 'tension', act: () => { m.act(cod, 'cheer'); m.sfx('boom', { vol: .5 }); }, say: ['megaclaw', 'I AM MEGACLAW! The new OFFICIAL lobster! I have a CONTRACT!'] }, S.close(f, { t: 2.4, say: ['fitzy', 'It\'s the same lobster. But bigger. With investors.'] }), S.close(green, { h: 1.7, d: 3, t: 1.6, act: () => m.act(green, 'cower') })]);
      m.music('heist'); let left = 5, state = 'stalk', t = 2, aimx = null; const bar = () => m.meter('cod', { label: 'Megaclaw', value: left / 5, tone: 'bad' }); bar(); m.goal('Boil Megaclaw', 'Dodge the belly flop. Then hit him while he\'s down.');
      const smack = m.button('smack', { label: 'CRACK HIM', cool: .5, when: () => state === 'down' && m.far(cod) < 4.4, run: () => { left -= 1; bar(); m.sfx('punch', { at: cod.spot }); m.sfx('splash', { at: cod.spot, vol: .5 }); m.cut.shake(.6); m.act(cod, 'hurt'); const p = m.here(cod); m.props.toss('paper', 8, { x: p.x, y: G.ground(p.x, p.z) + 1.4, z: p.z }, { v: 6, up: 5, life: 3 }); if (left === 3) m.chat([['megaclaw', 'My claw! My CONTRACTUAL claw!']]); } });
      let zone = null; m.each(dt => {
        t -= dt; if (state === 'stalk') { if (floor(t * 4) !== floor((t + dt) * 4)) cod.to(m.mine(), { speed: 2.6, stop: 2.4 }); if (t <= 0) { state = 'aim'; t = 1.15; cod.halt?.(); m.act(cod, 'windup'); aimx = { ...m.mine() }; cod.face(aimx); zone = m.pool(aimx, { colour: '#ff4a3d', r: 2.7, opacity: .5, y: .08 }); m.sfx('star', { vol: .4 }); m.bark('megaclaw', ['BELLY FLOP!', 'CATCH OF THE DAY!', 'MARKET PRICE!'], 1); } }
        else if (state === 'aim') { if (t < .55 && !cod.leapt) { cod.leapt = true; cod.to(aimx, { speed: 13, stop: .4, through: true }); } if (t <= 0) { cod.leapt = false; state = 'down'; t = 2.5; m.free(zone); zone = null; m.sfx('boom', { at: aimx, vol: .6 }); m.cut.shake(.9); m.act(cod, 'dizzy'); if (m.far(aimx) < 2.6 && !m.bot) { G.emit('hurt', { by: 'cod', amount: 14 }); m.bark('fitzy', ['He BUTTERED you, Mack!', 'Move your FEET!'], 2); } else m.toast('Now! Crack him!', { icon: 'person', tone: 'pass', ms: 1200 }); } }
        else if (t <= 0) { state = 'stalk'; t = 2.2; m.act(cod, 'idle'); }
      });
      await m.until(() => left <= 0, { kind: 'brawl', list: [cod], hit: () => { left -= 1; bar(); }, press: () => smack.press() }); smack.off(); m.meter('cod', null); if (zone) m.free(zone); cod.tough = false; m.strike(cod, 9999, 6);
      await m.scene(b, [{ from: { on: cod, r: 2.6, u: 1, f: 3.4 }, look: { on: cod, u: .5 }, fov: 44, t: 2.4, music: 'victory', act: () => m.sfx('cheer'), say: ['megaclaw', 'I went to JUILLIARD.'] }, S.close(green, { h: 1.7, d: 3.2, t: 2, act: () => m.act(green, 'dance') }), S.close(green, { h: 1.7, side: -1, d: 2.7, t: 2.4, act: () => m.act(green, 'wave'), say: ['lorenzo', '...Thanks.'] }), { from: { on: green, r: 2.2, u: 1.4, f: 3 }, look: { on: green, u: 1.5 }, fov: 40, t: 1.8, say: ['fitzy', 'HE TALKS?'] }]);
    },
  ],
};
async function stretch(m, gs, green) {
  let beat = 0, good = 0, n = 0, t = 0, last = 0, side = 0; const gap = 1.15, need = 8; m.goal('Sway to the organ', 'Tap when the bar is full');
  const tap = () => { const off = min(t, gap - t); if (G_() - last < .4) return; last = G_(); n++; if (off < .26) { good++; m.sfx('cheer', { vol: .35 }); m.toast(pick(['Lovely', 'Gorgeous', 'In tune', 'So moving']), { tone: 'pass', ms: 600 }); } else m.sfx('deny', { vol: .3 }); }, G_ = () => m.game.time, b = m.button('sway', { label: 'SWAY', run: tap });
  m.each(dt => { t += dt; if (t >= gap) { t -= gap; beat++; side ^= 1; m.sfx('tick'); } m.meter('sway', beat < need ? { label: 'Sway', value: 1 - min(t, gap - t) / (gap / 2), tone: 'gold' } : null); });
  await m.until(() => beat >= need, { kind: 'wait' }); b.off(); m.meter('sway', null); void green; void gs; m.style = { score: clamp(good / 5, 0, 1), label: 'Swaying', text: `${good} of ${need}` };
}

const PRU = bb(-411, 62), RUN = [[-200, 41], [120, 19], [420, -2], [596, -14], [606, -60], [596, -240], [591, -430], [540, -436], [320, -421], [70, -399], [-179, -380], [-600, -350], [-1040, -320], [-1084, -317]], LOW = bb(-905, -412);
const eviction = {
  id: 'eviction', title: 'Eviction Notice', by: 'dot', icon: 'house', after: ['greenmonster'], at: PRU, pitch: 'Christmas Eve. The top of the Pru. Bring everybody.', par: [300, 440], clean: [18, 34], pay: 25000, hard: 1.3, tod: 'golden', won: 'Nobody\'s getting evicted', moral: 'Except Chip. Chip is getting very evicted.',
  unlock: { id: 'free', text: 'The whole city is yours. Sorry, the whole city.' },
  stages: [
    async m => {
      const { S } = m.cut, G = m.game, r = m.road(bb(-411, 55)), y = m.yawTo(bb(-411, 55), bb(-200, 41)), b = { spot: r.spot, yaw: y }; m.v.b = b; m.dark('golden'); const side = m.gap(m.off(b, 6, 0), PRU) < m.gap(m.off(b, -6, 0), PRU) ? 1 : -1, c = { spot: m.open(m.off(b, side * (r.width / 2 + 4), 4), .5), yaw: y }; m.v.side = side;
      const dot = m.get('dot', () => m.actor('dot', c.spot)), f = m.get('f', () => m.actor('fitzy', m.off(c, 1.2, -.7))), prof = m.get('prof', () => m.actor('prof', m.off(c, -1.2, -.7))), k = m.get('k', () => m.actor('mack', m.off(c, .5, -1.9))), goose = m.get('gerald', () => m.actor('goose', m.off(c, -2.2, .3))), chip = m.get('chip', () => m.actor('chip', m.off(c, 0, 5.4), y + PI)); [dot, f, prof, k, goose].forEach(a => a.face(chip.spot)); chip.face(dot.spot); const den = m.get('den', () => m.prop('micro', m.off(b, 0, 24), { yaw: y }));
      await m.scene(c, [
        { from: [6, 180, -46], to: [3, 14, -15], look: [0, 200, 40], lookTo: [0, 1.4, 2], fov: 56, free: true, linear: false, t: 5, music: 'tension', say: ['chip', 'Merry Christmas, poor people! I own the VIEW now!'] },
        S.close(dot, { t: 2.8, say: ['dot', 'We got the deeds, we got the signatures, and we got a goose that hates your guts.'] }), S.close(chip, { t: 2.8, act: () => m.act(chip, 'talk'), say: ['chip', 'And I have LAWYERS! Had. I had lawyers. What did you do to Steven?'] }),
        S.close(prof, { t: 2, say: ['prof', 'He is a duck captain now. He seems happy.'] }), S.close(dot, { side: -1, d: 1.35, t: 3, say: ['dot', 'I brought you a card. It\'s got a snowman on it. It says get out.'] }), S.two(dot, chip, { t: 1.6, act: () => m.act(chip, 'point'), say: ['chip', 'You can\'t evict ME!'] }),
        { from: { on: den, r: -side * 5.2, u: 3, f: 8.5, flat: true }, to: { on: den, r: -side * 4.2, u: 3.3, f: 6.8, flat: true }, look: { on: den, u: 2, flat: true }, fov: 44, wide: true, t: 2.8, act: () => m.sfx('horn', { at: den.spot, vol: .5 }), say: ['chip', 'I brought my HOUSE! It\'s a micro-loft. It has WHEELS.'] }, S.close(f, { t: 1.6, say: ['fitzy', 'He\'s gonna drive the house. Mack, he\'s driving the HOUSE.'] }),
      ]);
      m.free(dot, f, prof, k, goose, chip, den); ['dot', 'f', 'prof', 'k', 'gerald', 'chip', 'den'].forEach(m.drop); await m.hold(m.drive(b.spot, y));
    },
    async m => {
      const G = m.game, b = m.v.b, rig = house(m, m.off(b, 0, 34), b.yaw, RUN, 12.5); m.music('chase'); const FR = [
        ['duggan', 'This is Duggan! I\'m not here officially! Biscuit is!', 'horse'], ['prof', 'I have attached a rocket to a shopping trolley! For science!', 'prof'], ['nigel', 'Is this the ten o\'clock tour? MARVELLOUS!', 'redcoat'], ['paul', 'THE HOUSE IS COMING! THE HOUSE IS COMING!', 'redcoat'], ['maureen', 'MY KEVIN GOT A SHUTOUT! WHO ARE WE HITTING?', 'jogger']]; let gone = 0, shed = 4;
      m.chat([['chip', 'Alexander! Close the bay window! We\'re MOVING!']]); m.each(dt => { const d = m.far(rig); gone = clamp(gone + (d > 160 ? dt / 10 : -dt / 4), 0, 1); m.meter('gap', gone > .02 ? { label: 'The house is getting away', value: gone, tone: 'bad' } : null); if (gone >= 1) m.fail('You lost a house. In traffic. An entire house.', 'dot'); if ((shed -= dt) < 0 && d < 90) { shed = 3.4 + random() * 2; const p = m.here(rig), y = rig.yaw + p.turn; m.props.toss(pick(['couch', 'toilet', 'recliner', 'crate', 'gnome', 'ironing']), 1, { x: p.x - sin(y) * 4, y: G.ground(p.x, p.z) + 2.4, z: p.z + cos(y) * 4 }, { v: 5, up: 4, life: 8, dir: [-sin(y) * .4, cos(y) * .4] }); m.sfx('whoosh', { at: rig.spot }); m.bark('chip', ['That was a FEATURE wall!', 'Not the toilet! It\'s SMART!', 'You\'re lowering the property value!', 'I\'m calling my mother!'], 7); } });
      await m.ram(rig, { hits: 5, reach: 7.4, text: 'Ram the house', sub: 'Yes, the house', onHit: (n, c) => { const p = m.here(c); m.props.toss('crate', 5, { x: p.x, y: G.ground(p.x, p.z) + 3, z: p.z }, { v: 8, up: 7, life: 7 }); m.cut.shake(.7); const [w, l, who] = FR[(n - 1) % 5]; m.chat([[w, l]], 0); const s = m.behind(-9 - n, n % 2 ? 5.5 : -5.5), a = m.actor(who, s, G.me.yaw); m.act(a, 'cheer'); a.to(m.behind(-34, n % 2 ? 5 : -5), { speed: 7 }); G.after(12, () => a.free()); m.sfx(who === 'horse' ? 'neigh' : 'cheer'); } });
      m.meter('gap', null); m.v.rig = { spot: { ...rig.spot }, yaw: rig.yaw }; m.free(rig);
    },
    async m => {
      const s = m.v.rig, G = m.game, rig = house(m, m.off({ spot: m.mine(), yaw: G.me.yaw - m.here(m.mine()).turn }, 0, 30), s.yaw, [...RUN.slice(9), [-1072, -369], [-1050, -385], [-1000, -410], [-930, -412]], 15); let j = 0; void s;
      await m.talk([['fitzy', 'He\'s heading for Storrow. Mack. MACK. How tall is that house?']]); m.chat([['prof', 'Four point one metres.'], ['fitzy', 'And the bridge?'], ['duggan', 'Oh, I LOVE this bridge.']], .4); m.each(dt => { rig.boost(m.far(rig)); if ((j += dt) > 9) { j = 0; m.bark('chip', ['CARS ONLY? This is a LIFESTYLE!', 'Alexander, what does "low clearance" mean?'], 1); } });
      await m.go(bb(-1040, -320), { text: 'Chase the house to Storrow Drive', sub: 'Everybody knows what\'s about to happen', r: 18, car: true, leash: 1.6 }); await m.go(bb(-985, -409), { text: 'Follow him under the bridge', sub: 'Well. You can go under.', r: 18, car: true, leash: 1.6 }); m.free(rig);
    },
    async m => {
      const { S } = m.cut, G = m.game, y = 1.54, b = { spot: LOW, yaw: y }; const p0 = m.prop('micro', m.off(b, 0, -46), { yaw: y }), chip = m.get('chip', () => m.actor('chip', m.open(m.off(b, 3.4, 9), .4))), dug = m.get('dug', () => m.actor('duggan', m.off({ spot: chip.spot }, 1.5, 1.8))), dot = m.get('dot', () => m.actor('dot', m.off({ spot: chip.spot }, -1.1, 2.4))), k = m.get('k', () => m.actor('mack', m.off({ spot: chip.spot }, .2, 3))), f = m.get('f', () => m.actor('fitzy', m.off({ spot: chip.spot }, -2.4, 2.8))); chip.hidden = true; [dug, dot, k, f].forEach(a => a.face(chip.spot)); let d = -46, v = 17, hit = false;
      const run = m.each(dt => { if (hit) return; d += v * dt; p0.move(m.off(b, 0, d), y); if (d > -7) { hit = true; const p = m.here(m.off(b, 0, -5)); m.sfx('crash', { at: LOW }); m.sfx('boom'); m.cut.shake(1); chip.hidden = false; for (const [n, c] of [['couch', 3], ['toilet', 2], ['recliner', 2], ['crate', 9], ['gnome', 3]]) m.props.toss(n, c, { x: p.x, y: G.ground(p.x, p.z) + 3, z: p.z }, { v: 9, up: 8, life: 26 }); p0.mesh.scale.set(1, .52, .8); G.mods.ui?.flash?.('#fff'); } }); if (m.skipCuts) { d = -8; }
      await m.scene(b, [
        { free: true, from: [3.2, 1.3, 3], to: [2.6, 1.5, .4], look: { on: p0, u: 2.2, flat: true }, fov: 52, wide: true, t: 4.4, music: null, say: ['chip', 'It\'s FINE! It has high CEILINGS!'] }, { from: [-1.8, 1.6, 7], to: [-1.4, 1.5, 4], look: [0, 1.6, -7], fov: 48, wide: true, t: 1.7, music: 'victory', act: () => m.sfx('cheer'), say: ['duggan', 'Undefeated! Since 1951!'] }, S.close(dug, { t: 1.4, act: () => m.act(dug, 'cheer'), say: ['duggan', 'UNDEFEATED!'] }),
        S.close(chip, { t: 2.8, act: () => m.act(chip, 'hands'), say: ['chip', 'My loft. My OATS. My mother is going to be so disappointed.'] }), S.close(dot, { t: 2.8, act: () => m.act(dot, 'talk'), say: ['dot', 'He\'s all yours, Mack. What do we do with him?'] }),
      ]); run(); if (!hit) { p0.move(m.off(b, 0, -7), y); chip.hidden = false; }
      const n = await m.choose('dot', 'What do we do with Chip?', ['Boot him. Literally.', 'Take his million dollars', 'Let Nana decide']); m.flags.ending = n; const at = { spot: chip.spot, yaw: m.yawTo(chip.spot, k.spot) };
      const END = [[S.close(k, { t: 1.2 }), { from: { on: chip, r: 1.6, u: 1.4, f: 3 }, look: { on: chip, u: 1 }, fov: 42, t: 2.2, act: () => { m.sfx('punch'); chip.knock ? chip.knock(0, 1, 6) : m.act(chip, 'fall'); m.cut.shake(.6); }, say: ['chip', 'OW! That\'s ASSAULT! And a very nice boot!'] }], [S.close(chip, { t: 2.8, act: () => m.act(chip, 'shrug'), say: ['chip', 'Take it! It\'s all in WorthCoin! It was a million this morning!'] }), S.close(f, { t: 2.2, say: ['fitzy', 'It\'s... eleven bucks now. That\'s half a sandwich.'] })], [S.close(dot, { d: 1.35, t: 2.6, say: ['dot', 'He washes dishes. Every Sunday. Till he quits bein\' a prick.'] }), S.close(chip, { t: 2, say: ['chip', 'Is there a dishwasher?'] }), S.close(dot, { side: -1, d: 1.25, t: 1.8, say: ['dot', 'Yes. He\'s called Chip.'] })]][n];
      await m.scene(at, [...END,
        S.close(dug, { t: 3, music: 'comedy', act: () => m.act(dug, 'talk'), say: ['duggan', 'Hold on. This house was parked. On a public road. Since Tuesday.'] }), S.close(dug, { side: -1, t: 3, say: ['duggan', 'That\'s one thousand, two hundred and four unpaid tickets, Mr. Worthington.'] }),
        { pos(k, out) { const p = m.here(m.off(b, 4.6 - k, 1.5 - k)); out.set(p.x, G.ground(p.x, p.z) + 1.1, p.z); }, aim(out) { const p = m.here(m.off(b, .8, -5)); out.set(p.x, G.ground(p.x, p.z) + .9, p.z); }, fov: 48, t: 2.6, act: () => { m.prop('boot', m.off(b, 1.6, -4.4), { yaw: y, scale: 1.8 }); m.sfx('buy'); }, say: ['duggan', 'So I booted it. I booted a HOUSE.'] },
        { from: { on: chip, r: .9, u: 1.6, f: 3.4 }, to: { on: chip, r: .6, u: 1.5, f: 2.8 }, look: { on: chip, u: 1.2 }, fov: 40, t: 2.2, act: () => m.act(chip, 'cower'), say: ['chip', 'I want to go home to Connecticut.'] },
        ...(m.flags.paid ? [] : [S.close(f, { t: 2, say: ['fitzy', 'So the fifty grand I owe you, that\'s gone too. Right?'] }), S.close(chip, { side: -1, t: 2.2, act: () => m.act(chip, 'shrug'), say: ['chip', 'Oh, I sold that. To a bank. In October.'] })]),
        S.two(dot, f, { t: 2.6, act: () => { dot.face(f.spot); f.face(dot.spot); }, say: ['dot', 'Fitzy. You put my house up with this kid.'] }), S.close(f, { side: -1, d: 1.35, t: 2, say: ['fitzy', '...How long have you known?'] }),
        S.close(dot, { t: 3, say: ['dot', 'Since August. You talk in your sleep, and you sleep on my couch.'] }), S.close(f, { d: 1.3, t: 1.6, say: ['fitzy', 'I\'m sorry, Nana.'] }), S.close(dot, { side: -1, t: 2.4, say: ['dot', 'I know you are. You\'re Irish, you were born sorry. You\'re peelin\' potatoes till Easter.'] }), S.close(dot, { d: 1.35, t: 2.8, act: () => m.act(dot, 'cheer'), say: ['dot', 'Merry Christmas, you beautiful assholes. Who\'s hungry?'] }),
      ]);
    },
  ],
};
function house(m, spot, yaw, run, speed) {
  const G = m.game, pin = m.prop('micro', spot, { yaw }), route = m.path('backbay', run); let i = 0, v = 4, want = speed; { let best = 1e9; route.forEach((p, n) => { const d = m.gap(p, spot); if (d < best) { best = d; i = n; } }); if (i < route.length - 1 && cos(m.yawTo(spot, route[i]) - yaw) < .2) i++; }
  const o = { spot: { ...spot }, yaw, speed: v, boost(d) { want = d > 90 ? 6 : d < 26 ? 20 : speed; }, free() { off(); m.free(pin); } };
  const off = m.each(dt => {
    if (i >= route.length) { if (run === RUN) i = route.length - 1; o.speed = v = max(0, v - dt * 6); return; } const t = route[i], d = m.gap(o, t); if (d < 9) { i++; return; } const w = m.yawTo(o.spot, t), e = Math.atan2(sin(w - o.yaw), cos(w - o.yaw)), me = m.far(o); const goal = run === RUN ? (me > 100 ? 7 : me < 18 ? speed + 2 : speed) : want; v += clamp(goal * (abs(e) > .5 ? .6 : 1) - v, -8 * dt, 5 * dt); o.yaw += clamp(e, -1.3 * dt, 1.3 * dt); o.speed = v;
    o.spot = m.off(o, 0, v * dt); pin.move(o.spot, o.yaw); pin.mesh.rotation.z = sin(G.time * 5) * .025 + clamp(e, -.3, .3) * .25;
    if (m.far(o) < 5.2 && G.me.car) { const p = m.here(o), dx = G.me.x - p.x, dz = G.me.z - p.z, l = hypot(dx, dz) || 1, c = G.session?.car; if (c) { c.vx *= .72; c.x += dx / l * .35; c.z += dz / l * .35; } }
  });
  return o;
}

export const FOUR = [horseplay, monster, eviction];

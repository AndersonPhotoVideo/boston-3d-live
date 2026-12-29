import { clamp, pick } from './story-kit.js';
import { NANA } from './story-one.js';

const { PI, abs, sin, cos, max, min, random, hypot, atan2 } = Math;
const fw = (x, z) => ({ k: 'fenway', x, z }), bb = (x, z) => ({ k: 'backbay', x, z }), ne = (x, z) => ({ k: 'northend', x, z }), cv = (x, z) => ({ k: 'civic', x, z }), zk = (x, z) => ({ k: 'zakim', x, z }), ec = (x, z) => ({ k: 'eastcambridge', x, z });

const MUSEUM = fw(-132, 619);
const gardener = {
  id: 'gardener', title: 'The Gardener Job', by: 'dot', icon: 'lock', after: ['finalexam'], at: fw(-78, 560), pitch: 'One painting. Eight moustaches. Zero speeding.', par: [360, 520], clean: [2, 6], pay: 40000, hard: 1.15, tod: 'night', moral: 'You drove the speed limit through Boston. Nobody will ever believe it.',
  unlock: { id: 'painting', text: 'The painting hangs in Nana\'s hall. Do not look too closely.' },
  then: { id: 'after8', name: 'Fitzy', lines: [['fitzy', 'Prof took Nana\'s deed to City Hall. They said a goose can\'t be a witness. They want the originals.'], ['fitzy', 'Chip\'s lawyer is leaving town with the REAL deeds.'], ['fitzy', 'He\'s gettin\' away on a duck boat. I\'m not drunk. Okay, I\'m drunk, but he\'s on a duck boat.']] },
  stages: [
    async m => {
      const { S } = m.cut, r = m.road(fw(-78, 566)), side = m.gap(m.off(r, 5, 0), MUSEUM) < m.gap(m.off(r, -5, 0), MUSEUM) ? 1 : -1, b = { spot: m.open(m.off(r, side * (r.width / 2 + 2.2), 0), .4), yaw: m.yawTo(r.spot, MUSEUM) }; m.v.b = b; m.dark();
      const dot = m.get('dot', () => m.actor('dot', b.spot, b.yaw)), f = m.get('f', () => m.actor('fitzy', m.off(b, 1.4, .3))), k = m.get('k', () => m.actor('mack', m.off(b, .5, 1.8))); dot.face(k.spot); f.face(dot.spot); k.face(dot.spot);
      await m.scene(b, [
        { from: [-3, 1.1, -4.4], to: [-2.2, 1.5, -3.2], look: { on: dot, u: 1.35 }, fov: 42, t: 2.8, music: 'heist', say: ['dot', 'The Gardener Museum. No, not THAT one. The other one. With the E.'] },
        S.close(f, { t: 2.6, act: () => m.act(f, 'talk'), say: ['fitzy', 'Every guard has a fake moustache. After the last heist, it\'s policy.'] }),
        S.close(dot, { t: 2.6, say: ['dot', 'It\'s the one with the boat. In the storm. You can\'t miss it.'] }), S.close(k, { t: 1.6, say: ['mack', 'And this pays off Fitzy.'] }),
        S.close(f, { side: -1, t: 3, act: () => m.act(f, 'talk'), say: ['fitzy', 'Guy in Revere gives us two hundred for it, I pay Chip, he\'s got nothing on the hou... on me.'] }), S.close(dot, { side: 1, t: 1.6, say: ['dot', 'Nothing on what, Fitzy?'] }), S.close(f, { d: 1.35, t: 1.6, say: ['fitzy', 'Me. Just me. I said me.'] }),
        S.close(dot, { side: -1, d: 1.3, t: 2.2, act: () => m.act(dot, 'point'), say: ['dot', 'And wipe your friggin\' feet. It\'s a museum.'] }),
      ]);
      m.free(k); m.drop('k'); await m.hold(m.walk(m.off(b, .5, 1.8), b.yaw));
    },
    async m => {
      const G = m.game, b = m.v.b, w = G.city.world, ring = around(m, MUSEUM, 4.5); m.music('tension'); const here = m.here(m.mine()); let i0 = 0, best = 1e9; ring.forEach((p, i) => { const q = m.here(p), d = hypot(q.x - here.x, q.z - here.z); if (d < best) { best = d; i0 = i; } });
      const n = ring.length, step = Math.max(3, Math.round(n / 14)), at = i => ring[((i0 + i) % n + n) % n], door = at(Math.round(n * .45)); void w; void b;
      const guards = [1, 2, 3, 4].map(i => m.actor(i % 2 ? 'bouncer' : 'cop', at(i * step + 1), 0)); guards.forEach((g, i) => { const c = (i + 1) * step + 1; m.patrol(g, [at(c + 3), at(c - 2)], { speed: 1, rest: 2.2 }); });
      const s = m.sneak(guards, { range: 10, half: .55, rate: 1, why: pick(['Eight guards. One moustache fell off. They\'re very embarrassed.', 'Caught. By a man named Kevin. In a fake moustache.']), label: 'Seen' });
      m.chat([['fitzy', 'Stay out of the red. Walk, don\'t run. Nobody sneaks at a sprint.']]); m.each(() => { if (s.value > .35) m.bark('guard', ['Who\'s there? I have a badge! And glue!', 'Is that a visitor? We close at five!', 'My moustache is tingling.'], 6); });
      await m.go(door, { text: 'Sneak to the back door', sub: 'Stay out of the red light', r: 2.6, foot: true, route: false, leash: 2 }); s.off(); m.v.door = door; m.v.yaw = m.me.yaw; await m.hold(G.mods.ui?.fade?.(true, .4) ?? Promise.resolve()); G.mods.ui?.fade?.(false, .5); m.free(guards);
    },
    async m => {
      const { S } = m.cut, G = m.game, door = m.v.door, y = m.yawTo(MUSEUM, door), b = { spot: door, yaw: y }; const p = [-1.7, 0, 1.7].map((x, i) => { const o = m.prop('painting', m.off(b, x, .5), { yaw: y + PI, scale: .85 }); if (i === 1) o.mesh.scale.multiplyScalar(.6); if (i === 2) o.mesh.rotation.z = .12; return o; }), g = m.actor('bouncer', m.off(b, 3.4, -.3), y); void g; void p; m.act(g, 'sit');
      if (!m.again) { let pickd = 0; await m.scene(b, [{ from: [0, 1.6, 6], to: [0, 1.4, 4.4], look: [0, .9, 0], fov: 48, wide: true, t: 2.6, music: 'heist', say: ['fitzy', 'Eleven fuckin\' minutes. There\'s three of \'em with boats.'] }]); pickd = await m.choose('fitzy', 'Which one, Mack?', ['The big one. Everybody will see it', 'The small one. Fits on the roof', 'The one that says GIFT SHOP']); m.v.pick = pickd; await m.talk([['fitzy', ['Jesus, that\'s heavy. Grab the other end, I got a bad everything.', 'It\'s cute. It\'s a travel masterpiece.', 'It\'s eighteen dollars. The tag\'s still on.'][pickd]], ['guard', 'Zzz. Moustache. Zzz.']]); }
      m.free(p); await m.wait(.1);
    },
    async m => {
      const G = m.game, r = m.road(fw(-56, 579)); await m.hold(m.drive(r.spot, m.yawTo(r.spot, fw(19, 576)))); const y = G.me.yaw, art = m.own({ ...art_(m) }); void art; void y; let heat = [.3, .12, 0][m.v.pick ?? 1], over = 0, t = 0, talk = 26, busy = false, bi = 0;
      const cop = m.car(['police'], m.behind(22), G.me.yaw); m.music('tension'); m.chat([['fitzy', 'There\'s a cruiser RIGHT behind us. Drive normal.'], ['fitzy', 'I said NORMAL! Like a guy with a mortgage!'], ['dot', 'Thirty miles an hour. Both hands. Smile.']], .6);
      m.onBump = () => { heat = min(1, heat + .22 * m.ease); m.bark('dot', ['That was a mailbox, Mack!', 'Dentists don\'t DO that!', 'Smile BIGGER.'], 3); };
      const Q = [['duggan', 'Evening. Nice painting on your roof.', ['"What painting?"', '"It\'s a sunroof."', '"My kid made it."'], ['...Fair enough.', 'Huh. Stormy out up there.', 'Kid\'s got a future.'], [.1, -.1, -.2]], ['duggan', 'You\'re doing the speed limit. In Boston. Why?', ['"I respect the law."', '"I\'m lost."', '"I\'m from Ohio."'], ['Now I\'m REALLY suspicious.', 'Yeah, there we go. That checks out.', 'Oh, honey. I\'m so sorry.'], [.25, -.1, -.3]]];
      m.each(dt => {
        const v = abs(G.me.speed), lim = 14.2; over = max(0, v - lim); const p = m.here(m.mine()), rd = G.city.world.nearestRoadPoint(p.x, p.z), off = rd && rd.dist > (rd.width || 8) / 2 + 2.5; heat = clamp(heat + (over > 0 ? min(.16, .03 + over * .02) * m.ease : off ? .08 * m.ease : v < 1.2 ? .012 : -.025) * dt, 0, 1);
        m.meter('sus', { label: over > 0 ? 'TOO FAST' : off ? 'THAT IS A SIDEWALK' : 'Duggan\'s suspicion', value: heat, tone: heat > .6 ? 'bad' : 'warn' }); if (over > 0) m.bark('dot', ['Slow DOWN, you lunatic!', 'Is that thirty? That is not thirty.'], 5); if ((t += dt) > .8) { t = 0; if (m.far(cop) > 17) cop.follow(m.behind(9), { speed: clamp(v + 2, 5, 16) }); else if (m.far(cop) < 11) cop.stop?.(); }
        if (heat >= 1 && !m.bot) m.fail('Pulled over. Duggan said you drive beautifully. Then she looked up.', 'duggan'); if ((talk -= dt) < 0 && !busy && bi < Q.length && !m.bot) { busy = true; const [w, q, o, a, e] = Q[bi++]; m.choose(w, q, o).then(n => { heat = clamp(heat + e[n], 0, 1); return m.talk([[w, a[n]]]); }).catch(() => {}).finally(() => { busy = false; talk = 34; }); }
      });
      const end = m.road(bb(-120, 32)).spot; await m.go(end, { text: 'Take the painting to the Prof', sub: 'Stay under 30. Hit nothing. Be a dentist.', r: 12, slow: 4, car: true, leash: 2 }); m.style = { score: 1 - heat, label: 'Dentist rating', text: Math.round((1 - heat) * 100) + '%' }; m.meter('sus', null); cop.stop?.(); m.free(cop);
    },
    async m => {
      const { S } = m.cut, r = m.road(m.mine()), b = { spot: m.open(m.off(r, r.width / 2 + 2.6, 2), .4), yaw: r.yaw }, prof = m.get('prof', () => m.actor('prof', b.spot)), dot = m.get('dot2', () => m.actor('dot', m.off(b, .4, -2.2))), f = m.get('f2', () => m.actor('fitzy', m.off(b, 1.6, -1.6))), art = m.prop('painting', m.off(b, -.9, -.9), { yaw: b.yaw, scale: .8 }); void art; prof.face(dot.spot); dot.face(prof.spot); f.face(prof.spot);
      await m.scene(b, [
        S.close(prof, { t: 2.8, music: 'comedy', act: () => m.act(prof, 'talk'), say: ['prof', 'Remarkable brushwork. And here, in the sky, a tiny number seven.'] }),
        { from: [-1.9, 1.5, 1.6], to: [-1.6, 1.2, .8], look: [-.9, .8, -.9], fov: 40, t: 2.2, say: ['prof', 'Seven is "storm grey". This is a paint-by-numbers.'] },
        S.close(f, { t: 1.8, act: () => m.act(f, 'hands'), say: ['fitzy', 'WHAT?'] }), S.close(dot, { t: 2.6, side: -1, say: ['dot', 'Well of course. I made it. I swapped them in 1990.'] }), S.close(prof, { t: 1.6, say: ['prof', 'Then where is the real one?'] }),
        S.close(dot, { d: 1.25, t: 2.4, say: ['dot', 'My bathroom. It goes with the towels.'] }),
        S.close(f, { side: -1, t: 2.6, act: () => m.act(f, 'hands'), say: ['fitzy', 'Nana! That\'s two hundred grand! We could pay him TOMORROW!'] }), S.close(dot, { side: 1, t: 1.6, say: ['dot', 'Pay who, sweetheart? For what?'] }), S.close(f, { d: 1.3, t: 1.6, say: ['fitzy', '...Nobody. For nothing. Nice towels.'] }),
      ]);
    },
  ],
};
function art_(m) { const G = m.game, o = m.props.mesh('painting'); G.scene.add(o); const off = m.each(() => { const y = G.me.yaw; o.visible = G.me.car; o.position.set(G.me.x, G.ground(G.me.x, G.me.z) + 1.35, G.me.z); o.rotation.set(0, -y + PI / 2, 0); }); return { free() { off(); o.removeFromParent(); } }; }
function around(m, centre, pad) {
  const c = m.here(centre), w = m.game.city.world, out = []; for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2; let r = 70; while (r > 6 && !w.buildingAt(c.x + sin(a) * r, c.z - cos(a) * r)) r -= .7; r += pad; const x = c.x + sin(a) * r, z = c.z - cos(a) * r; if (!w.collide(x, z, .5).hit && !w.submerged?.(x, z)) out.push(m.game.there(x, z, centre.k)); } return out.length > 20 ? out : Array.from({ length: 40 }, (_, i) => m.open(m.off({ spot: centre }, sin(i / 40 * 6.28) * 40, cos(i / 40 * 6.28) * 40), .5));
}

const DUCK = [[611, -16], [632, -23], [866, -24], [881, -27], [894, -41], [897, -58], [861, -376], [855, -436], [816, -447], [591, -439], [320, -421], [-179, -380]];
const duck = {
  id: 'duckhunt', title: 'Duck Hunt', by: 'fitzy', icon: 'flamingo', after: ['gardener'], at: bb(415, 6), pitch: 'A lawyer is escaping on a tour bus that floats.', par: [230, 340], clean: [16, 30], pay: 8000, hard: 1.18, moral: 'If you look to your left, you will see a felony.',
  unlock: { id: 'duck', text: 'Rubber ducks now fall off things. You did this.' },
  then: { id: 'after9', name: 'Nana Dot', lines: [['dot', 'Mack, there\'s a noise in Chip\'s lobby. A big wet noise.'], ['fitzy', 'And some guy in a tricorn hat says you\'re slow. On a horse. Just saying.'], ['fitzy', 'He rides past every house we need a signature from. Also just saying.']] },
  stages: [
    async m => {
      const { S } = m.cut, at = m.road(bb(415, -2)), y = m.yawTo(at.spot, bb(611, -16)), b = { spot: at.spot, yaw: y }; m.v.b = b; m.dark('day'); const boat = m.get('boat', () => m.car(['quack', 'bus'], m.off(b, 0, 26), y, { paint: '#f2c531' })), law = m.get('law', () => m.actor('banker', m.open(m.off(b, 5.6, 15), .4))), f = m.get('f', () => m.actor('fitzy', m.open(m.off(b, 5.6, 3), .4))); f.face(boat.spot); law.face(f.spot);
      await m.scene(b, [
        { from: [9, 1.4, 14], to: [7.4, 1.8, 15.5], look: { on: boat, u: 1.8 }, fov: 48, t: 3, music: 'comedy', say: ['guide', 'Welcome aboard! I\'m Captain Quackers! Everybody say QUACK!'] },
        { from: { on: law, r: .8, u: 1.6, f: 2.4 }, look: { on: law, u: 1.55 }, fov: 36, t: 2.2, act: () => m.act(law, 'talk'), say: ['lawyer', 'Quack. Now drive, or I\'ll sue this duck.'] },
        S.close(f, { t: 2, act: () => m.act(f, 'point'), say: ['fitzy', 'That\'s him! He\'s got the deeds! He said QUACK!'] }),
        S.close(f, { side: -1, d: 1.35, t: 1.6, act: () => { m.free(law); m.drop('law'); boat.follow(m.path('backbay', DUCK), { speed: 12 }); }, must: true, say: ['fitzy', 'Follow that duck.'] }),
      ]);
      m.free(f); m.drop('f'); if (!m.me.car) await m.hold(m.drive(b.spot, y));
    },
    async m => {
      const G = m.game, boat = m.get('boat', () => { const c = m.car(['quack', 'bus'], m.off(m.v.b, 0, 40), m.v.b.yaw, { paint: '#f2c531' }); c.follow(m.path('backbay', DUCK), { speed: 12 }); return c; }); m.music('chase'); let gone = 0, quack = 5, i = 0;
      const PA = ['On your right, a historic lamp post! On your left, a CRIMINAL!', 'Please keep your hands inside the lawsuit!', 'That bump was the ghost of John Hancock!', 'Folks, this is NOT on the regular tour!', 'If we enter the water, your ticket covers it! If not, also yes!', 'Everybody QUACK if you want your deposit back!'];
      m.each(dt => { const d = m.far(boat); gone = clamp(gone + (d > 150 ? dt / 10 : -dt / 4), 0, 1); m.meter('gap', gone > .02 ? { label: 'He\'s getting away', value: gone, tone: 'bad' } : null); if (gone >= 1) m.fail('The duck got away. The duck always gets away.', 'fitzy'); if ((quack -= dt) < 0 && d < 70) { quack = 8; m.chat([['guide', PA[i++ % PA.length]]]); m.sfx('honk', { at: boat.spot, rate: 1.4 }); } });
      await m.ram(boat, { hits: 4, text: 'Ram the duck boat', sub: 'Politely. There are tourists.', onHit: (n, c) => { const p = m.here(c); m.props.toss('duck', 9, { x: p.x, y: G.ground(p.x, p.z) + 3, z: p.z }, { v: 7, up: 7, life: 9, scale: 1.5 }); m.sfx('honk', { at: c.spot }); m.chat([[...[['lawyer', 'I will bill you for that!'], ['guide', 'That one\'s coming out of the tip jar!'], ['lawyer', 'OBJECTION! OBJECTION!'], ['guide', 'We\'re going in the water, folks! QUACK!']][min(3, n - 1)]]], 0); } }); m.meter('gap', null);
    },
    async m => {
      const { S } = m.cut, boat = m.has('boat'); if (boat) { boat.stop?.(); m.free(boat); m.drop('boat'); }
      if (m.game.host.fade || true) await m.talk([['guide', 'Next stop, the RIVER! That\'s not a metaphor!'], ['fitzy', 'He\'s cutting across the water! Beat him to the Cambridge side!']]);
      const dock = m.road(ec(240, 230)).spot, c = m.clock(330, 'He lands in', 'He landed first. He tipped the duck. He\'s in Canada now.', 'fitzy'); m.music('chase'); m.v.dock = dock; const bank = [['guide', 'On the left, a car going VERY fast! Wave, everybody!'], ['lawyer', 'Why is it so slow? It\'s a BOAT!'], ['guide', 'Sir, it\'s a bus with ambitions.']]; m.chat(bank, 7);
      await m.go(dock, { text: 'Beat the duck to the Cambridge side', sub: 'Any bridge. No rules.', r: 14, slow: 9, car: true, leash: 4, keep: m.markAt }); m.style = { score: clamp(c.left / 60, 0, 1), label: 'Time to spare', text: Math.round(c.left) + 's' }; c.off();
    },
    async m => {
      const { S } = m.cut, d = m.v.dock, r = m.road(d), b = { spot: m.open(m.off(r, r.width / 2 + 3, 0), .4), yaw: r.yaw + PI / 2 }, law = m.get('l2', () => m.actor('banker', m.off(b, 0, 2.6), b.yaw + PI)), f = m.get('f3', () => m.actor('fitzy', m.off(b, 1.2, -.4))), k = m.get('k3', () => m.actor('mack', m.off(b, -.4, -.4)));
      law.face(k.spot); f.face(law.spot); k.face(law.spot); const p = m.here(b); m.props.toss('duck', 12, { x: p.x, y: m.game.ground(p.x, p.z) + 2, z: p.z }, { v: 6, up: 4, life: 30, scale: 1.4 });
      await m.scene(b, [
        S.two(law, k, { t: 2.8, music: 'comedy', act: () => m.act(law, 'hands'), say: ['lawyer', 'Fine! Take the deeds! I get seasick on a DOCK!'] }), S.close(f, { t: 2.6, act: () => m.act(f, 'cheer'), say: ['fitzy', 'We got \'em! Wait. These are all signed by Chip\'s MOTHER.'] }),
        S.close(k, { t: 1.2, say: ['mack', 'Is that good?'] }), S.close(law, { side: 1, t: 3, act: () => m.act(law, 'talk'), say: ['lawyer', 'It means he doesn\'t own a brick of it. She does. He told her it was for a hospital.'] }),
        S.close(law, { side: -1, t: 2.8, act: () => m.act(law, 'shrug'), say: ['lawyer', 'He\'s thirty-four. She still packs his lunch.'] }), S.close(k, { side: 1, t: 1.6, say: ['mack', 'So the condos are dead.'] }),
        S.close(law, { d: 1.35, t: 3.4, say: ['lawyer', 'The zoning board can still wave it through. Unless six neighbors object. In writing. Can I go throw up now?'] }),
      ]);
    },
  ],
};

const WAVE_NE = [[-102, -29], [-85, -34], [-61, -32], [71, 13], [156, 52], [264, 109], [320, 176], [340, 238], [345, 294], [348, 371]], nonna = i => ({ like: 'dot', key: 'nonna' + i, name: 'Nonna', wear: 'plain', hold: null, stance: 'hips', size: [.88, .84, .9, .86][i], top: [0x5a7d4a, 0x7a4a6a, 0x9a5a34, 0x3f6a8a][i], low: [0x3a3f33, 0x33283a, 0x3a2c24, 0x26323c][i], hair: 0xdcdad4 }), NONNA = [[71, 13], [212, 82], [330, 207], [346, 320]];
const molasses = {
  id: 'molasses', title: 'Cold Brewtality', by: 'dot', icon: 'food', after: ['duckhunt'], at: ne(-104, -24), pitch: 'It happened in 1919 with molasses. This is worse. It has caffeine.', par: [150, 230], clean: [8, 18], pay: 9500, hard: 1.2, moral: 'The North End will be awake until March.',
  unlock: { id: 'brew', text: 'Cold brew on tap at Nana\'s. Tap is not optional.' },
  then: { id: 'after10', name: 'Nana Dot', lines: [['dot', 'The girls are all here. Nobody\'s slept. They cleaned my gutters.'], ['dot', 'He got coffee on Rosemarie\'s good rug, Mack. She was thinking about selling. She isn\'t now.']] },
  stages: [
    async m => {
      const { S } = m.cut, r = m.road(ne(-102, -29)), y = m.yawTo(ne(-85, -34), ne(-61, -32)), b = { spot: r.spot, yaw: y }; m.v.b = b; m.dark('day'); const chip = m.get('chip', () => m.actor('chip', m.open(m.off(b, r.width / 2 + 2, 6), .4))), g = m.get('g', () => m.actor('goon', m.off({ spot: chip.spot }, 1.3, .8))), dot = m.get('dot', () => m.actor('dot', m.open(m.off(b, r.width / 2 + 2, 15), .4))); chip.face(g.spot); g.face(chip.spot); dot.face(chip.spot);
      await m.scene(b, [
        S.close(chip, { side: -1, t: 3, d: 2.2, act: () => m.act(chip, 'talk'), say: ['chip', 'This street hates me, Dave. So I\'m giving them free coffee. All of it. At once.'] }),
        S.close(chip, { t: 2.8, d: 2, music: 'comedy', act: () => m.act(chip, 'talk'), say: ['chip', 'A four-storey cold brew fountain. In the lobby. It\'s a STATEMENT.'] }),
        S.close(g, { t: 2.2, say: ['goon', 'Boss, the wall is sweating.'] }), S.close(chip, { side: -1, t: 1.8, say: ['chip', 'That\'s just the building\'s creative process.'] }),
        { from: [0, 2.2, 18], to: [0, 1.6, 14], look: [0, 1.4, -6], fov: 50, t: 2.6, music: 'tension', act: () => { m.sfx('boom'); m.cut.shake(1); const p = m.here(m.off(b, 0, -9)); m.props.toss('crate', 8, { x: p.x, y: 4, z: p.z }, { v: 10, up: 7, life: 5 }); }, say: ['dot', 'Oh, for shit\'s sake. Not AGAIN.'] },
        S.close(dot, { side: -1, d: 1.3, t: 1.8, act: () => m.act(dot, 'point'), say: ['dot', 'Get in the car! Get the girls! DRIVE!'] }),
      ]);
      m.free(chip, g, dot); ['chip', 'g', 'dot'].forEach(m.drop); await m.hold(m.drive(m.off(b, 0, 24), y));
    },
    async m => {
      const G = m.game, wave = m.own(brew(m, m.path('northend', WAVE_NE), -14)); m.music('chase'); let buzz = 0, saved = 0; const girls = NONNA.map(([x, z], i) => { const r = m.road(ne(x, z)), s = m.open(m.off(r, (i % 2 ? -1 : 1) * (r.width / 2 + 1.2), 0), .3); return { r, a: m.actor(nonna(i), s) }; }); girls.forEach(g => m.act(g.a, 'wave'));
      const SAY = ['About time! I have a lasagna in!', 'Wait, my purse! And my OTHER purse!', 'I\'m not leaving without the statue of Saint Anthony!', 'Is this the bus? Eh, I\'ll take it.'];
      m.each(dt => {
        const gap = wave.gap(), touch = gap < 1.5; buzz = clamp(buzz + (touch ? dt * .22 : -dt * .05), 0, 1); m.meter('brew', { label: buzz > .15 ? 'CAFFEINE' : gap < 40 ? 'Wave: ' + Math.round(max(0, gap)) + ' m behind' : 'Wave: catching up', value: buzz > .15 ? buzz : 1 - clamp(gap / 80, 0, 1), tone: buzz > .15 || gap < 14 ? 'bad' : 'warn' });
        if (touch) { const c = G.session?.car; if (c && m.me.car) { if (c.vx < 24) c.vx += dt * 9; c.yawRate = (c.yawRate || 0) + sin(G.time * 31) * dt * 7; } m.cut.shake(.3); m.bark('fitzy', ['I drank some! I can feel my fuckin\' TEETH!', 'My TEETH are awake!', 'I just did my taxes! All of them!'], 5); } if (buzz >= 1 && !m.bot) m.fail('Your heart is now a drum solo.', 'dot');
      });
      m.chat([['fitzy', 'It\'s a WAVE! Of COFFEE! We\'re gonna drown wide AWAKE!'], ['dot', 'My card game\'s down there! Four broads and three good hips! And every one of \'em\'ll argue!']]);
      for (const [i, g] of girls.entries()) { await m.go(g.r.spot, { text: 'Rescue the nonnas', sub: `${saved} of 4 aboard. The coffee is coming.`, r: 9, slow: 7, car: true, icon: 'heart' }); wave.wait(3.2); saved++; m.act(g.a, 'cheer'); m.free(g.a); m.sfx('pass', { vol: .5 }); m.toast(`Nonna ${i + 1} of 4 is in the car`, { icon: 'heart', tone: 'pass' }); m.chat([['nonna', SAY[i]]], .1); }
      const out = m.road(cv(468, -253)).spot; await m.go(out, { text: 'Get them to high ground', sub: 'All four nonnas aboard. All four are talking.', r: 14, car: true, leash: 2 }); m.meter('brew', null); m.v.out = out; m.v.yaw = m.me.yaw - m.here(out).turn;
    },
    async m => {
      const { S } = m.cut, G = m.game, r = m.road(m.v.out || m.mine()), y = Math.cos(r.yaw - (m.v.yaw || 0)) > 0 ? r.yaw : r.yaw + PI, b = { spot: r.spot, yaw: y }, path = [m.off(b, 0, -60), m.off(b, 0, -30), m.off(b, 0, -9)], wave = m.own(brew(m, path, 0)), z = m.get('zz', () => m.car(['slippery', 'truck'], m.off(b, 0, 2), y + PI)), f = m.get('f', () => m.actor('fitzy', m.open(m.off(b, r.width / 2 + 1.5, 6), .4))), dot = m.get('d2', () => m.actor('dot', m.open(m.off(b, r.width / 2 + 2.6, 7.4), .4))), non = m.get('non', () => m.actor(nonna(0), m.open(m.off(b, r.width / 2 + 3.6, 8.8), .4))); non.face(dot.spot); wave.free_ = true; wave.cap(47); f.face(b.spot); dot.face(b.spot);
      await m.scene(b, [
        { from: [3.4, 1.4, 11], to: [2.6, 1.7, 8], look: [0, 1.5, -12], fov: 50, t: 3.4, music: 'tension', act: () => m.sfx('boost'), say: ['fitzy', 'It\'s ice, Nana! It MAKES ICE! It\'s all it does!'] },
        { from: [-4, 1.2, 5], to: [-3, 2.6, 6], look: [0, 1.4, -9], fov: 48, t: 3, music: 'victory', act: () => { wave.freeze(); m.sfx('glass'); m.sfx('crash'); G.mods.ui?.flash?.('#dff6ff'); }, say: ['fitzy', 'I FROZE THE COFFEE!'] },
        S.close(dot, { t: 2.6, music: 'comedy', act: () => m.act(dot, 'drink'), say: ['dot', 'So it\'s a friggin\' iced coffee.'] }), S.close(f, { t: 1.8, say: ['fitzy', 'It\'s the biggest iced coffee in Boston.'] }), S.close(dot, { side: -1, d: 1.3, t: 2, say: ['dot', 'Needs sugar.'] }),
        S.close(non, { t: 3.2, act: () => m.act(non, 'point'), say: ['nonna', 'Dot, that boy sent me a letter to sell my house. I used it to light the oven. Take me home.'] }),
      ]);
    },
  ],
};

function brew(m, path, back) {
  const G = m.game, { T } = G, N = 10, W = 13, geo = new T.PlaneGeometry(1, 1, 14, N), mat = new T.MeshStandardMaterial({ color: '#3a1d0b', roughness: .16, metalness: .05, vertexColors: true, side: T.DoubleSide }), mesh = new T.Mesh(geo, mat); mesh.name = 'Story brew'; mesh.frustumCulled = false; G.scene.add(mesh); const col = new Float32Array(geo.attributes.position.count * 3); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  let stop = 1e9, s = back, hold = 0, ice = 0, t = 0, pts = []; const build = () => { let d = 0; pts = path.map((p, i) => { const h = m.here(p); if (i) { const q = m.here(path[i - 1]); d += hypot(h.x - q.x, h.z - q.z); } return { x: h.x, z: h.z, d }; }); }; build(); const offHome = G.on('home', build);
  const at = d => { let i = 1; while (i < pts.length - 1 && pts[i].d < d) i++; const a = pts[i - 1], b = pts[i], k = (d - a.d) / max(.01, b.d - a.d); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: atan2(b.x - a.x, a.z - b.z) }; };
  const along = (x, z) => { let best = 1e9, d = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], vx = b.x - a.x, vz = b.z - a.z, l = hypot(vx, vz) || 1, k = clamp(((x - a.x) * vx + (z - a.z) * vz) / l / l, i === 1 ? -9 : 0, i === pts.length - 1 ? 9 : 1), q = hypot(a.x + vx * k - x, a.z + vz * k - z); if (q < best) { best = q; d = a.d + l * k; } } return d; };
  const prof = [[-26, .05], [-20, .5], [-13, 1.1], [-7, 1.9], [-3, 2.8], [-.6, 3.5], [.9, 3.3], [1.5, 2.3], [1.1, 1.2], [1.8, .4], [3.2, .04]], pos = geo.attributes.position;
  const off = m.each(dt => {
    t += dt; const me = along(G.me.x, G.me.z), gap = me - s; hold = max(0, hold - dt); if (!ice) s += dt * (hold > 0 ? 4 : gap > 62 ? 22 : gap > 26 ? 12.5 : 9.5); s = min(s, stop); if (ice) ice = min(1, ice + dt * 1.6);
    const f = at(s), low = G.ground(f.x, f.z);
    for (let j = 0; j <= N; j++) for (let i = 0; i <= 14; i++) { const n = j * 15 + i, [d, h] = prof[j], p = at(s + d), u = i / 14 - .5, w = W * (1 - .1 * abs(cos(j))), wob = ice ? 0 : sin(t * 5 + i * 1.3 + j) * .16 + sin(t * 8.3 + i * 2.1) * .1, x = p.x + cos(p.yaw) * u * w + sin(p.yaw) * wob, z = p.z + sin(p.yaw) * u * w - cos(p.yaw) * wob, y = low + h * (.82 + .18 * cos(u * 5 + t * (ice ? 0 : 2))) + wob * .5; pos.setXYZ(n, x, y, z); const c = j > 4 && j < 8 ? .55 + .45 * sin(i * 3.1 + t * 3) : .12, k = clamp(c + ice * .6, 0, 1); col[n * 3] = 1 + k * 3.2; col[n * 3 + 1] = 1 + k * 5 + ice * 2; col[n * 3 + 2] = 1 + k * 8 + ice * 9; }
    pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  });
  return { gap: () => along(G.me.x, G.me.z) - s, wait(v) { hold = v; }, cap(v) { stop = v; }, freeze() { ice = .01; mat.roughness = .05; }, free() { off(); offHome(); mesh.removeFromParent(); geo.dispose(); mat.dispose(); } };
}

export const THREE = [gardener, duck, molasses];

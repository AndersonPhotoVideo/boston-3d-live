import { createHouse } from './story-house.js';
import { createCart, cartProps, PILE } from './story-cart.js';
import { DOOR, MAT, COIN, LEVER, BAYS, BELT, STAND, SHUTTERS, CRATES, VAN, BEATS } from '../inside/fed-plan.js';

const { PI, abs, sin, cos, max, min, hypot, random, exp, round } = Math, EAST = PI / 2, WEST = -PI / 2;
export const BILLS = 15000, ENOUGH = 14;
const SPOTS = [[0, -2.4], [.6, -7.6], [.6, -11.2], [4.2, -11.2], [4.2, -14.6], [4.6, -17.8], [-1.6, -11.4], [-1.9, -17.8], [1.6, -18.8], [-7, -10], [-7, -5], [8.6, -10.4], [9, -16.6], [8.2, -18.6], [8.2, -20.6], [8.2, -24], [8.2, -28], [8.2, -33], [8.2, -38], [7.9, -43.2], [5.4, -44.2], [2, -44.2], [-.6, -44.2], [-.6, -48.4], [-9, -27], [0, -27],
  [-17.8, -50.4], [-11.6, -50.4], [-4, -50.4], [3, -50.4], [11, -50.4], [-17.8, -56.6], [-4.4, -53.6], [.4, -53.6], [11, -53.4], [-13.4, -56.9], [-7, -56.9], [1.2, -56.9], [6, -56.9], [9.4, -57], [-14, -60.4], [1.2, -60.4], [9.9, -61.6], [-16.9, -63.9], [-11.6, -63.9], [-5, -63.9], [1.2, -63.9], [6, -63.9], [10, -63.9], [-17.6, -67.4], [-4.2, -67.4], [8.6, -67.4], [-17.2, -70.9], [-12, -70.9], [-4.2, -70.9], [2.6, -70.9], [8.4, -71], [-12, -75], [-14.4, -77.4], [3.2, -75.2], [5.6, -75.4], [-4.4, -76.8],
  [-14.4, -82.6], [-14, -87.6], [-9.2, -87], [-7.7, -90.4], [-8, -94], [-8.3, -95.8], [-8.3, -99], [-8.3, -104.4], [-8.2, -109.2], [-6, -110.3], [-1, -110.3], [3.2, -110.3], [8, -110.3], [12.6, -110.6], [13.7, -113.4], [13.7, -117], [13.7, -119.8], [12.6, -124], [8, -126.8], [3.4, -127.2]];

export const FED_DOOR = m => { const I = m.game.host.inside, p = I.PLACES.find(q => q.id === 'fed'), C = cos(p.turn), S = sin(p.turn); return { yaw: p.turn, at: (x, z) => ({ k: p.home, x: p.x + x * C - z * S, z: p.z + x * S + z * C }) }; };
const TELLER = { like: 'student', name: 'Teller', wear: 'plain', fig: 'f1', top: 0xe9e4d8, low: 0x2b2f3a, stance: 'notes', hold: 'clipboard' };
let nth = 0; const OUTFIT = { like: 'cop', name: 'Bank Security', wear: 'sentry', top: 0x8694a3, low: 0x2b2f36, stance: 'belt', hp: 90 }, watch = () => ({ ...OUTFIT, fig: ['m6', 'm2', 'f1', 'm4'][nth++ % 4] });
export const WALTER = { ...OUTFIT, name: 'Walter', fig: 'm2', stance: 'belt' };
const haul = m => { const k = 'haul' + m.stage; if (m.again && m.v[k]) [m.v.units, m.v.load] = m.v[k]; else m.v[k] = [m.v.units ??= 20, m.v.load ??= m.v.units]; };
const units = m => m.v.units ?? 20, gap = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
export const dollars = (m, kept = m.v.cash ?? 1) => max(200000, round(units(m) * BILLS * (.6 + .4 * kept) / 1000) * 1000);
export const say = n => '$' + n.toLocaleString('en-US');

async function enter(m, x, z, yaw, door, force) {
  cartProps(m); m.free(m.crew || []); m.crew = []; const h = createHouse(m, 'fed', { nodes: SPOTS, level: 0, girth: .5 }), log = o => { m.crew.push(o); return o; }, { actor, prop } = h;
  h.actor = (...a) => log(actor(...a)); h.prop = (...a) => log(prop(...a));
  if (force || m.again || !h.on) { const S = m.game.state, still = () => [0, 0]; S.aimed = yaw + h.turn; S.push = still; try { for (let i = 0; i < 6 && (!i || !h.on); i++) await h.stand(x, z, yaw, door); } finally { if (S.push === still) S.push = null; } }
  h.open(); h.lock('You walked out. The cart is still in there. It misses you.');
  const cart = createCart(m, h, [x + sin(yaw) * 1.1, z - cos(yaw) * 1.1], yaw, { load: m.v.load || 0 }); m.crew.push(cart); cart.grab(); return { h, cart };
}
const strays = (m, h, list) => list.map(([who, points, o]) => h.guard(who, points, { speed: .95, rest: 2.4, ...o }));

function belong(m, h, cart, guards, { boss = [], range = 8.5, rate = .62, easy = () => false, why }) {
  let fuss = 0, away = 0; const hid = () => cart.held && cart.still > .5 && BAYS.some(([x, z]) => gap([x, z], cart.at) < 1.5);
  const know = g => easy(g) ? 0 : !cart.held ? (away > 2.4 ? 1 : 0) : fuss > 0 ? 1 : cart.noise > .05 ? .35 + .65 * cart.noise : boss.includes(g) && !hid() ? .8 : 0;
  const eyes = m.sneak(guards, { range, half: .6, rate, calm: .2, know, why });
  m.each(dt => {
    fuss -= dt; away = cart.held ? 0 : away + dt; if (cart.noise > .3) m.bark('fitzy', ['Slow down! That wheel sounds like a pig in a blender!', 'You\'re RUNNING, Mack! Nobody runs with sheets!', 'Walk! The wheel is SNITCHING on you!'], 9);
    else if (!cart.held && away > 3) m.bark('dot', ['Where\'s the cart? Without the cart you\'re just a stranger in a bank.', 'You left the cart! Who ARE you without the cart?'], 9);
    for (const g of guards) if (g.a.hp < g.a.most) m.fail('You punched a guard. The sheets were a very good story until then.', 'fedguard');
  });
  m.button('letgo', { label: 'Let go of the cart', near: .97, icon: 'person', when: () => cart.held && cart.still > 1.4 && !cart.glued, run: () => cart.drop() }); m.button('cart', { label: 'Take the cart', near: .3, icon: 'cash', when: () => !cart.held && gap(h.mine(), cart.at) < 1.9, run: () => cart.grab() });
  cart.onCrash = (hit, who) => {
    const near = guards.filter(g => !easy(g) && gap(h.room(g.a), h.mine()) < range + 2 && h.seen(g.a)); if (near.length) { fuss = 2.2; eyes.value = min(.97, eyes.value + .1 + .05 * hit); }
    if (who) { (who.a || who).play?.('shrug'); m.bark('teller', ['My FOOT! That\'s my good foot!', 'Watch it, sheets!', 'I have a bad hip and a worse lawyer!'], 3); } else m.bark('fitzy', ['What was THAT? Was that you? Tell me that was the building.', 'You hit a wall. In a BANK. With a HAMPER.'], 6);
  };
  return eyes;
}

const lobby = async m => {
  m.v.load = 0; const { h, cart } = await enter(m, 0, -2.6, 0, 'front', true); m.music('tension');
  const nice = m.v.said === 0, desk = h.guard(watch(), [[-6.6, -14.4, .5]]), post = h.guard(watch(), [[10.9, -22.2, WEST]]), folk = strays(m, h, [['banker', [[-1.8, -5], [-1.9, -17.8], [2, -19.4]]], ['stylist', [[8.8, -10.2], [1, -11.2], [-8, -9.6]], { rest: 3.4 }], [TELLER, [[1.6, -18.8], [9, -16.4], [4.2, -11.2]], { rest: 3 }]]); cart.folk = [...folk, post];
  belong(m, h, cart, [desk, post], { easy: g => nice && g === desk, why: 'They walked you out. All three of them. The hamper got its own guy.' });
  const flaps = [-1, 1].map(s => h.prop('flap', 8.2 - s * 1.36, DOOR.gate[1], { yaw: s < 0 ? PI : 0 })), bar = h.gate('lobby', [6.7, DOOR.gate[1]], [9.7, DOOR.gate[1]], 0, 1.2); bar.shut = true;
  m.chat([nice ? ['desk', 'Walter says you\'re okay. Walter doesn\'t say that about ANYBODY.'] : ['desk', 'Sheets? Through the back. Roll over the scale so I don\'t have to get up.'], ['fitzy', 'Walk like you work here. No. Slower. Like you\'ve worked here a WHILE.'], ['dot', 'Push with your hips, Mack! Jesus. No wonder you\'re single.']], .8);
  await h.walk([...MAT], { text: 'Push the cart onto the scale', sub: 'Walk. That wheel squeals if you run.', icon: 'cash', done: () => cart.held && gap(m.bot ? h.mine() : cart.at, MAT) < .8 }); cart.glued = true; await m.until(() => cart.speed < .25);
  m.sfx('coin'); m.act(post.a, 'talk'); m.chat([['fedguard', 'Eleven pounds. That\'s the cart. So it\'s empty. So you\'re honest.'], ['fedguard', 'It gets weighed on the way out, too. I\'m kidding. Nobody\'s ever asked for that.']], .1); await m.wait(1.1); cart.glued = false;
  bar.shut = false; m.sfx('door'); let k = 0; m.each(dt => { k = min(1, k + dt * 1.6); flaps.forEach((f, i) => { f.mesh.rotation.y = -(f.yaw) + (i ? -1 : 1) * k * 1.5; }); });
  await h.walk([-.6, -44.2], { text: 'Take the cart to the counting floor', sub: 'Through the gate, down the hall', r: 2.2, icon: 'cash' });
};

const counting = async m => {
  m.v.load = 0; const { h, cart } = await enter(m, -.6, -43.4, 0, 'front'); m.music('tension');
  const smell = m.v.said === 1, turned = h.guard('banker', BEATS.boss.map(p => [...p]), { speed: 1.2, rest: .9, hold: 'clipboard' }), beat = h.guard('stylist', BEATS.beat.map(p => [...p]), { speed: 1.05, rest: 1.6 }), keeper = h.guard(watch(), [[-14.4, -78.9, PI]]), all = [turned, beat, keeper], folk = strays(m, h, [[TELLER, [[-4, -50.4], [-4.4, -56.4], [-14, -57]]], [{ ...TELLER, fig: 'm4' }, [[6, -56.9], [1.2, -63.9], [-5, -63.9]], { rest: 4 }]]);
  let spree = 0, told = false; const busy = () => spree > 0, eyes = belong(m, h, cart, all, { boss: [turned, beat], range: smell ? 6 : 8.5, easy: busy, why: 'The clipboard asked for your name. You said "Sheets".' }), shut = h.gate('shred', [-15.8, DOOR.shred[1]], [-13, DOOR.shred[1]], 0, 2.6); shut.shut = true;
  m.each(dt => {
    cart.folk = busy() ? [] : [...folk, ...all]; if (spree > 0 && (spree -= dt) <= 0) { shut.shut = true; m.chat([['fedguard', 'Okay! Okay. That\'s all of them. Nobody pull that again.']], 0); }
    if (!busy() && gap(h.mine(), [-14.4, -77]) < 3.4) m.bark('fedguard', ['Shredder\'s closed. I\'m on my sandwich.', 'Nope. Not till I finish this. It\'s a foot long.'], 8); if (eyes.value > .35 && !told) { told = true; m.chat([['dot', 'The clipboards! They\'re counting carts! Park with the other ones and you\'re furniture!']], 0); }
  });
  m.chat([['fitzy', 'Oh my God. Oh my GOD. That\'s all MONEY? I need to sit down. I AM sitting down.'], ['dot', 'Don\'t lick anything. The shredder\'s at the back.'], ...(smell ? [['teller', 'Is that the laundry? Walter was right. I can taste it.']] : [])], .6);
  await h.walk([-13.4, -75.6], { text: 'Get to the shredder room', sub: 'Clipboards count carts. Park with the others to hide.', r: 3, icon: 'cash' });
  m.act(keeper.a, 'shrug'); m.chat([['fedguard', 'Shredder\'s closed. I\'m on my sandwich.'], ['dot', 'You know what a guard makes an hour? Drop some change.']], 0);
  while (true) {
    await pull(m, h, cart); spree = 19 / m.ease; shut.shut = false; m.sfx('quarters', { at: h.at(...COIN) }); m.cut.shake?.(.3); const mouth = h.at(COIN[0] - 1.8, COIN[1] + .2), p = m.here(mouth), y = h.floor(p.x, p.z); let pour = 0;
    const off = m.each(dt => { if (spree < 8 || (pour -= dt) > 0) return; pour = .12; m.props.toss('quarter', 3, { x: p.x, y: y + .9, z: p.z }, { v: 2.6, up: 1.6, life: 9, away: .5, stay: true }); if (random() < .12) m.sfx('quarters', { at: mouth, vol: .5 }); });
    [...all, ...folk].forEach((g, i) => { const q = i * 1.25 + .5; g.mode = 'lure'; g.wait = 17 / m.ease; g.look = a => a.play(i % 2 ? 'cheer' : 'cower'); g.to = [COIN[0] - 2.4 - (i % 3) * .75, COIN[1] + 1.6 + sin(q) * 1.3]; g.go(g.to, 3); });
    m.chat([['fedguard', 'QUARTERS! Free quarters! I got a kid in COLLEGE!'], ['dot', 'Look at them go. Run, Mack. Nobody\'s counting anything but change.']], 0);
    const got = await Promise.race([cross(m, h, cart), m.until(() => spree <= 0)]); off(); if (got === 'in') return; m.unmark();
  }
};
const cross = async (m, h, cart) => { if (!cart.held) await fetch(m, h, cart); await h.walk([-14.4, -83], { text: 'Get the cart into the shredder room', sub: 'Everybody is on the floor. You can run.', r: 1.7, icon: 'cash', done: () => cart.held && h.mine()[1] < -81.4 }); return 'in'; };
const fetch = async (m, h, cart) => { m.goal('Take the cart back', 'No cart, no sheets. No sheets, no story.'); m.mark(cart, { r: 1, icon: 'cash', route: false }); await m.until(() => cart.held, { kind: 'use', inside: true, get spot() { return cart.spot; }, thing: cart, r: 1.8, press: () => cart.grab() }); m.unmark(); };
const pull = async (m, h, cart) => {
  await h.walk([5.4, -75.3], { text: 'Get to the coin machine', sub: 'It is full of quarters. It has one lever.', r: 1.9, icon: 'cash' });
  await h.use([LEVER[0] - .7, LEVER[1] + .5], 'Pull the lever', { text: 'Pull the lever', sub: 'Drop every quarter in the building', r: 2.4, icon: 'cash' }); cart.drop();
};

const belt = async m => {
  m.v.load = 0; const { h, cart } = await enter(m, -14.4, -83, 0, 'front'), G = m.game, S = G.state; m.music('heist'); const back = h.gate('shred', [-15.8, DOOR.shred[1]], [-13, DOOR.shred[1]], 0, 2.6); back.shut = true;
  if (!m.again) m.chat([['dot', 'There it is. Every tired old bill in New England, going to its death.'], ['dot', 'Perfectly good money! A little soft. I\'ve been called worse.']], .3);
  await h.walk([...STAND], { text: 'Push the cart up to the belt', sub: 'Stop at the yellow marks', r: 1.7, icon: 'cash' }); cart.drop(); G.mods.cast.player.locked = true;
  const spot = [STAND[0] - .72, -89.42], feet = G.host.inside.feet, stand = () => { const p = h.at(...spot); Object.assign(feet, { x: spot[0], z: spot[1] }); Object.assign(S, { x: p.x, z: p.z, yaw: h.turn, pitch: 0 }); }; cart.place([STAND[0] - 2.2, -89.05], WEST); stand();
  let n = 0, junk = 0, reach = 9, left = 72, speed = 1.35, next = .4, miss = 0, over = false, calm = 0; const zone = .68 / min(1, .6 + .4 * m.ease), run = [], fly = [], full = () => n >= PILE || n + junk >= PILE + 3, scene = o => { const p = h.at(...o); return m.here(p); };
  const was = G.lens, eye = new G.T.Vector3(), aim = new G.T.Vector3(); let fov = 0; G.lens = (cam, dt) => { if (m.cut.on) { was(cam, dt); return; } const tall = cam.aspect < 1, a = scene(tall ? [STAND[0] + .5, -85.6] : [STAND[0] + 1.5, -86.3]), b = scene([STAND[0] - (tall ? 0 : .1), -90.1]), y = h.floor(a.x, a.z); fov ||= cam.fov; eye.set(a.x, y + (tall ? 3.7 : 2.95), a.z); aim.set(b.x, y + .85, b.z); cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(aim); const f = tall ? 62 : 50; if (abs(cam.fov - f) > .02) { cam.fov = f; cam.updateProjectionMatrix(); } };
  const lens = m.own({ free() { if (!was) return; G.lens = was; const cam = G.camera; if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); } S.push = null; G.mods.cast.player.locked = false; } }); S.aimed = h.turn + .42; S.push = () => { stand(); return [0, 0]; };
  const show = () => m.meter('take', { label: say(n * BILLS), value: n / PILE, tone: n >= ENOUGH ? 'good' : 'warn' }); show();
  const put = (kind, x) => { const o = m.props.put(kind, h.at(x, BELT.z + (random() - .5) * .3), { y: BELT.y, yaw: h.turn + (random() - .5) * .5 }); return m.own({ o, kind, x, z: BELT.z + (random() - .5) * .3, free: () => o.free() }); };
  const catch_ = () => {
    if (miss > 0 || over) return; reach = 0; G.mods.cast.player.body.t = 0; const b = run.filter(q => abs(q.x - STAND[0]) < zone).sort((p, q) => abs(p.x - STAND[0]) - abs(q.x - STAND[0]))[0]; if (!b) { miss = .5; m.sfx('whoosh', { vol: .5 }); m.bark('dot', ['Air! You grabbed AIR!', 'Too soon! That\'s what your grandfather used to do.', 'It was right THERE! I could smell it!'], 6); return; }
    run.splice(run.indexOf(b), 1); fly.push({ b, t: 0, x: b.x, z: b.z }); const v = b.kind === 'goldbundle' ? 2 : b.kind === 'bundle' ? 1 : 0; n = min(PILE, n + v); if (!v) { junk++; m.sfx('deny', { vol: .6 }); m.bark('dot', ['That\'s CANADIAN! Look at it! It\'s smiling!', 'That\'s from Canada, Mack! It\'s worth a sandwich!'], 3); } else { m.sfx(v > 1 ? 'buy' : 'coin', { vol: .7 }); if (v > 1) m.bark('dot', ['The FAT one! You got the fat one!', 'Hundreds! I felt that in my knees!'], 4); } show();
  };
  m.goal('Grab the green bundles', 'Tap when one crosses the yellow. Leave the Canadian ones.'); const g = m.button('grab', { label: 'Grab!', icon: 'cash', near: .2, run: catch_ }), done = m.button('enough', { label: 'That\'s enough', key: 'Q', also: true, icon: 'flag', run: () => { over = true; }, when: () => n >= ENOUGH });
  const tick = m.each(dt => {
    if (m.cut.on) return; left -= dt; miss -= dt; reach += dt; const hard = min(1, (72 - left) / 60); speed = left > 0 ? 1.45 + 1.95 * hard * m.ease : 1.35;
    if ((next -= dt * speed) < 0) { next = 1.15 + random() * 1.1 - .25 * hard; const q = random(), kind = q < .27 ? 'maple' : q < .32 + .09 * hard ? 'goldbundle' : 'bundle'; run.push(put(kind, BELT.x0 + .3)); }
    for (const b of [...run]) { b.x -= speed * dt; b.o.move(h.at(b.x, b.z), b.o.yaw); if (b.x < BELT.x1 - .5) { run.splice(run.indexOf(b), 1); m.free(b); const p = scene([BELT.x1 - .2, BELT.z]); m.sfx('shred', { vol: .35 }); m.props.toss('bill', 2, { x: p.x, y: h.floor(p.x, p.z) + 1.5, z: p.z }, { v: 1.6, up: 1.4, life: 1.4, scale: .5 }); if (b.kind !== 'maple') m.bark('dot', ['There goes a Buick.', 'That one was somebody\'s wedding.', 'I heard it scream, Mack.'], 14); } }
    for (const f of [...fly]) { f.t += dt * 2.6; const k = min(1, f.t), x = f.x + (cart.at[0] - f.x) * k, z = f.z + (cart.at[1] - f.z) * k; f.b.o.move(h.at(x, z), f.b.o.yaw + dt * 5); f.b.o.mesh.position.y += sin(k * PI) * .7 - k * .25; if (k >= 1) { fly.splice(fly.indexOf(f), 1); m.free(f.b); cart.count = min(PILE, n + junk); } }
    if (m.bot && left < 71) { n = 20; over = true; }
    const pl = G.mods.cast.player; pl.hold = 'fetch'; pl.body.reach = reach; if (full() || left < 0 && n >= ENOUGH) over = true; if (left < 12 && left > 0 && n >= ENOUGH) m.bark('fitzy', ['Mack, he\'s on the phone. The guard. He\'s smiling at the phone. That\'s bad.'], 60);
  });
  await m.until(() => over, { kind: 'grab', inside: true, spot: h.at(...spot), thing: { get spot() { return h.at(...spot); } }, get due() { return run.some(b => b.kind !== 'maple' && abs(b.x - STAND[0]) < zone * .7) && miss <= 0; }, get sum() { return n; }, press: catch_, stop: () => { if (n >= ENOUGH) over = true; } });
  g.off(); done.off(); tick(); G.mods.cast.player.hold = null; m.v.units = n; m.v.load = min(PILE, n + junk); cart.count = m.v.load; run.forEach(b => m.free(b)); fly.forEach(f => m.free(f.b)); m.meter('take', null);
  const { S: K } = m.cut, base = { spot: h.at(...spot), yaw: h.turn };
  await m.scene(base, [
    { from: [2.6, 2.4, -3.6], to: [2.2, 2, -3], look: [-.6, 1, .5], fov: 44, wide: true, free: true, t: 2.6, music: 'tension', act: () => m.sfx('phone', { vol: .5 }), say: ['fedguard', 'Hey, boss. Laundry was just here. Lovely people. They noticed the BUILDING.'] },
    { from: [-1.5, 1.5, 1.7], to: [-1.2, 1.5, 1.5], look: [0, 1.45, 0], fov: 38, free: true, t: 2, say: ['fedguard', '...What do you mean, Thursdays?'] },
    { from: [.5, 1.55, 1.6], to: [.4, 1.55, 1.2], look: [0, 1.5, 0], fov: 40, free: true, t: 2, act: () => m.sfx('siren'), say: ['fedguard', 'Is this thing on the LOUDSPEAKER? Oh, I\'m so fucking fired.'] },
  ], { face: h.turn, showMe: true });
  m.free(lens);
};

const alarm = async m => {
  haul(m); const { h, cart } = await enter(m, -11.2, -87.2, EAST, 'front', true), G = m.game; m.music('chase'); const bell = m.snd?.loop?.('yelp', { vol: .2 }); m.crew.push(m.own({ free: () => bell?.stop?.() }));
  const slow = (m.v.said === 2 ? 1.25 : 1) / m.ease, times = [15, 23.5, 32].map((t, i) => t * slow * (1 + .16 * cart.weight)), past = [() => h.mine()[1] < SHUTTERS[0][1] - .2, () => h.mine()[0] > SHUTTERS[1][0] + .2, () => h.mine()[1] < SHUTTERS[2][1] - .2]; let t = 0;
  const doors = SHUTTERS.map(([x, z, across], i) => { const g = h.gate('run' + i, across ? [x, z - 2.25] : [x - 2.25, z], across ? [x, z + 2.25] : [x + 2.25, z], 0, 3); return { g, p: h.prop('roller', x, z, { yaw: across ? 0 : EAST }), done: false }; }), lamps = [[-8.3, -98.2], [-3, -112.4], [9, -112.4], [15.8, -116]].map(([x, z]) => h.prop('beacon', x, z, { y: 2.9, glow: 1.6, hue: '#ff2a1c' }));
  const chasers = [h.guard(watch(), [[-12.2, -82.2, 0]]), h.guard(watch(), [[-16.6, -82.4, 0]])], ahead = h.guard(watch(), [[8.2, -110.2, WEST]]); let flat = false, free = 2.2;
  m.each(dt => {
    if (m.cut.on) return; t += dt; if (free > 0 && (free -= dt) <= 0) { h.chase(chasers, { speed: 2.55, reach: .9, why: 'Tackled by a man who still had a sandwich.', who: 'fedguard' }); m.bark('fedguard', ['It\'s WEDNESDAY! STOP! It\'s WEDNESDAY!'], 5); }
    lamps.forEach((l, i) => { l.mesh.visible = sin(t * 9 + i) > -.2; });
    doors.forEach((d, i) => { const k = min(1, t / times[i]), y = 2.78 * (1 - k * k * .35 - k * .65); d.p.mesh.position.y += y - (d.y ?? 0); d.y = y; const by = past[i](); if (k >= 1 && !d.done) { d.done = true; d.g.shut = true; m.sfx('boom', { vol: .5 }); if (!by && !m.bot) m.fail(['The shutter won. It has one job and it is better at it than you.', 'Closed. You and a hundred pounds of money, sharing a hallway.'][i % 2], 'fitzy'); else if (by && i < 2) m.bark('fitzy', ['It SHUT! Right on your ass! That was fuckin\' beautiful!', 'Indiana Jones didn\'t have a HAMPER!'], 4); } });
    if (!flat && gap(cart.at, h.room(ahead.a)) < 1) { if (cart.speed > 1.2) { flat = true; const [a, b] = [h.room(ahead.a), cart.at], c = m.here(h.at(...a)), e = m.here(h.at(...b)), l = hypot(c.x - e.x, c.z - e.z) || 1; ahead.a.knock((c.x - e.x) / l, (c.z - e.z) / l, 4); cart.knock(.55); m.sfx('punch'); m.cut.shake?.(.4); m.bark('fitzy', ['HE GOT LAUNDERED!', 'Clean him up on aisle MONEY!'], 4); } }
  }); cart.folk = [{ get a() { return ahead.a; }, get down() { return flat || cart.speed > 1.1; } }]; cart.onCrash = () => { if (cart.count > 8 && random() < .5) spill(1); m.bark('dot', ['The WALL! The wall was there the whole TIME!'], 8); };
  function spill(k) { const p = m.here(cart.spot); m.v.units = max(8, units(m) - k); cart.count -= k; m.props.toss('bill', 14, { x: p.x, y: h.floor(p.x, p.z) + 1.1, z: p.z }, { v: 3.2, up: 3, life: 4 }); }
  m.button('throw', { label: 'Throw some cash', icon: 'cash', near: .9, cool: 5, when: () => cart.count > 6 && chasers.some(g => g.mode === 'hunt' && gap(h.room(g.a), h.mine()) < 5), run: () => { spill(1); m.sfx('whoosh'); let n = 0; for (const g of chasers) if (g.mode === 'hunt' && gap(h.room(g.a), h.mine()) < 9) { n++; g.mode = 'greed'; g.a.halt(); g.a.play('cower'); m.game.after(3.4, () => { if (g.mode === 'greed') { g.mode = 'hunt'; g.a.play('idle'); } }); } if (n) m.bark('fedguard', ['I\'m not PICKING these up! I\'m... I\'m HOLDING them!', 'This is EVIDENCE! It\'s going in my evidence pocket!'], 3); } });
  m.chat([['fitzy', 'All of SOUTHIE heard that! Go! I\'m backing the van in out back!'], ['dot', 'The doors are coming down! Push!'], ['fitzy', 'Okay. I hit a pole. Van\'s fine. The pole is NOT fine.']], .1);
  await h.walk([3.2, -127.2], { text: 'Get to the loading dock', sub: 'Beat the shutters. They do not reopen.', r: 1.8, icon: 'car', done: () => cart.held && h.mine()[0] < 5.2 && h.mine()[1] < -122.5 }); m.v.load = cart.count; bell?.stop?.();
};

const ramp = async m => {
  haul(m); const { h, cart } = await enter(m, 5, -127.2, WEST, 'front'), G = m.game, S = G.state, I = G.host.inside; m.music('chase');
  const boxes = CRATES.map(([x, z, s]) => { const o = h.prop('crate', x, z, { scale: s / .62, yaw: random() * .5 }); return { x, z, s, o, hit: false }; }), who = m.actor('mack', cart.spot, WEST + h.turn, { exact: true, indoors: true, floor: h.floor, solid: false }); m.crew.push(who);
  if (!m.again) m.chat([['mack', 'There\'s a ramp.'], ['fitzy', 'Don\'t you do it. Mack. That\'s HOW MANY pounds? Don\'t you DO it.'], ['dot', 'GET IN THE HAMPER, MACK!']], 0);
  let u = 2.4, lat = 0, over = false, shaken = 0; const was = G.lens, pos = new G.T.Vector3(), eye = new G.T.Vector3(), aim = new G.T.Vector3(); let fov = 0, near = 0;
  cart.drop(); const from = [3.4, -127.2]; Object.assign(I.feet, { x: from[0], z: from[1] }); { const p = h.at(...from); Object.assign(S, { x: p.x, z: p.z, yaw: WEST + h.turn, pitch: 0 }); } cart.place(from, WEST);
  who.mount_ = { k: { mesh: true }, rider: who }; who.play('hamper'); const load = cart.weight, pl = G.mods.cast.player; pl.locked = true;
  cart.drive = (ix, iz, dt) => {
    const C = cos(h.turn), N = sin(h.turn), rz = iz * C - ix * N, st = max(-1, min(1, -rz / 1.82)), [x, z] = h.mine(), top = 7.4 + 1.8 * load; u = min(top, u + (x < 2 ? 2.5 + load : .8) * dt); lat += (st * 3.7 - lat) * (1 - exp(-dt * (5.4 - 2.6 * load)));
    if (x < -33) lat += ((z - VAN[1]) * 2.4 - lat) * (1 - exp(-dt * 6)); if (z < -130.3 && lat > 0 || z > -124.1 && lat < 0) { if (abs(lat) > 1.4) { m.sfx('crash', { vol: .35 }); shaken = .5; } lat *= -.35; }
    for (const b of boxes) if (!b.hit && abs(x - b.x) < b.s / 2 + .5 && abs(z - b.z) < b.s / 2 + .32) { b.hit = true; b.o.hide(true); shaken = 1; u *= .6; m.sfx('crash'); m.sfx('whoosh', { vol: .5 }); navigator.vibrate?.(40); const p = m.here(h.at(b.x, b.z)), y = h.floor(p.x, p.z); m.props.toss('plank', 6, { x: p.x, y: y + .6, z: p.z }, { v: 5, up: 4, life: 3 }); m.props.toss('bill', 14, { x: p.x, y: y + 1.2, z: p.z }, { v: 4, up: 3.4, life: 4 }); if (cart.count > 6) { cart.count -= 1; m.v.units = max(8, units(m) - 1); } m.bark('fitzy', ['That was a CRATE! That was a whole CRATE!', 'STEER! Lean! Use your ASS, Mack!'], 2); }
    if (x < VAN[0] + 2.3) over = true; cart.tilt = -lat * .035; cart.pitch = x < 2 && x > -38 ? -.1 : 0; const vx = -u, vz = -lat; return [vx * C - vz * N, vx * N + vz * C];
  }; S.aimed = WEST + h.turn; S.push = (a, b, dt) => m.cut.on || over ? [0, 0] : cart.drive(a, b, dt);
  G.lens = (cam, dt) => { if (m.cut.on) { was(cam, dt); return; } fov ||= cam.fov; const body = G.scene.getObjectByName('Walker'); if (body) body.visible = false; const p = cart.prop.mesh.position, w = WEST + h.turn, k = min(1, u / 9), tall = cam.aspect < 1; near += ((3.6 + 1.1 * k) - near) * (1 - exp(-dt * 4)); shaken = max(0, shaken - dt * 1.8); pos.copy(p); eye.set(p.x - sin(w) * near, p.y + 2.15 + (tall ? .5 : 0), p.z + cos(w) * near); eye.y += sin(G.time * 60) * .06 * shaken; aim.set(p.x + sin(w) * 5, p.y + .3, p.z - cos(w) * 5); cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(aim); cam.rotateZ(lat * .012); const f = (tall ? 70 : 54) + 16 * k * k; if (abs(cam.fov - f) > .02) { cam.fov = f; cam.updateProjectionMatrix(); } };
  m.crew.push(m.own({ free() { G.lens = was; if (fov) { G.camera.fov = fov; G.camera.updateProjectionMatrix(); } S.push = null; pl.locked = false; } }));
  m.each(() => { const o = cart.prop.mesh.position, w = WEST + h.turn; who.x = o.x - sin(w) * .12; who.z = o.z + cos(w) * .12; who.h = w; who.y = o.y + .78 - .39 * (who.size || 1); who.v = who.gv = 0; who.lean = 0; who.sway = max(-1, min(1, lat / 3.7)); });
  m.goal('Steer round the crates', 'Left and right. Aim for the van.'); await m.until(() => over, { kind: 'ride', inside: true, spot: h.at(...VAN), thing: { get spot() { return h.at(...VAN); } }, boxes, h, get u() { return u; } });
  m.sfx('boom'); m.sfx('crash'); const p = m.here(cart.spot); m.props.toss('bill', 26, { x: p.x, y: h.floor(p.x, p.z) + 1.2, z: p.z }, { v: 5, up: 5, life: 3 }); m.sfx('cheer', { vol: .5 }); await m.wait(.45);
  h.leaving = true; m.v.load = cart.count; await m.ui?.fade?.(true, .14); who.mount_ = null; leave(m);
};
export function leave(m) { m.free(m.crew || []); m.crew = []; m.indoors(null); const I = m.game.host.inside; if (I.place?.id === 'fed') I.leave('dock'); }

export const INSIDE = [lobby, counting, belt, alarm, ramp];

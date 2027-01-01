import { createRide, TALK } from './act-getaway.js';

const KILL = ['That one\'s on FIRE, Mack!', 'Holy shit, you\'re good at this!', 'Ooh, he had the nice lights on that one!', 'That was a state trooper! That\'s a whole different judge!', 'There goes somebody\'s pension!', 'He\'s gonna have to walk back to the station!'];
const LEFT = ['LEFT! Hang on!', 'Goin\' left! I think it\'s left!', 'Left! Nobody use that lane!'], RIGHT = ['RIGHT! Hang on!', 'Right turn! Hold onto somethin\'!', 'Goin\' right! Was that a stop sign?'];

export async function getaway(m, end, TRUCK, lane) {
  const G = m.game, touch = document.documentElement.classList.contains('touch'), fade = (on, s) => { if (m.ui && !m.bot) m.ui.fade(on, s); };
  fade(true, .3); await m.wait(.4);
  if (!m.me.car || m.v.stand) { const at = m.v.stand || lane; await m.hold(m.mount(TRUCK)); await m.hold(m.drive(at.spot, at.yaw)); }
  await m.hold(m.cast?.dressed?.('fitzy', 'mack', 'cop') || Promise.resolve());
  const car = G.session.car, here = { spot: G.there(car.x, car.z), yaw: car.heading - G.here(m.mine()).turn }; m.v.stand ||= here;
  const R = createRide(m, end); if (!R.start()) { R.free(); fade(false, .3); return false; }
  const { mack, fitzy } = R.cabin(), glass = on => { if (R.glass) R.glass.visible = on; };
  const cab = (from, to, look, o) => ({ free: true, pos(k, out) { G.camera.near = .05; R.seat(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k, out); }, aim(out) { R.seat(...look, out); }, ...o, act() { glass(false); o.act?.(); } });
  const both = o => cab([.02, 1.78, 3.25], [0, 1.76, 2.95], [0, 1.50, .3], { fov: 34, t: 2.4, wide: true, ...o }), M = o => cab([.02, 1.64, 1.60], [.06, 1.63, 1.50], [.47, 1.68, .28], { fov: 36, t: 1.6, ...o }), F = o => cab([-.02, 1.68, 1.60], [-.06, 1.67, 1.50], [-.47, 1.74, .28], { fov: 38, t: 1.6, ...o });
  const dash = o => cab([.10, 1.95, .05], [.08, 1.92, .18], [.10, 1.30, 1.55], { fov: 50, t: 1.4, ...o });
  const road = (ahead, side, up, aimAt, o) => { let p = null; return { free: true, wide: true, pos(k, out) { G.camera.near = .11; out.set(p.x, p.y + up + k * (o.rise || 0), p.z); }, aim(out) { aimAt(out); }, ...o, act() { glass(true); p = R.at(ahead, side); const q = o.act?.(); if (q) p = q; p.y = G.ground(p.x, p.z); } }; };
  const truckAt = (x, y, z) => out => R.seat(x, y, z, out);
  R.speed(10); m.music(''); await m.wait(.5); fade(false, .5);
  let wave = null, far = null;
  await m.scene({ at: m.mine(), yaw: 0 }, [
    road(34, 4.5, 1.1, truckAt(0, 1.6, 0), { fov: 34, t: 2.2, act: () => m.music('comedy') }),
    both({ t: 1.8, say: ['mack', 'You hear that?'] }),
    F({ t: 1.1, act: () => m.act(fitzy, 'gab'), say: ['fitzy', 'Hear what?'] }),
    M({ t: 2.2, act: () => m.act(mack, 'mirror'), say: ['mack', 'Nothin\'. I don\'t hear a thing.'] }),
    F({ t: 3.6, act: () => m.act(fitzy, 'gab'), say: ['fitzy', 'We lost \'em? Holy shit. I never lost anybody. Mall cop got me one time. He was eatin\' a pretzel. I was in a CAR.'] }),
    M({ t: 1.8, say: ['mack', 'How do you lose to a guy with a pretzel?'] }),
    F({ t: 1.4, act: () => m.act(fitzy, 'shrug'), say: ['fitzy', 'He knew the mall, Mack.'] }),
    both({ t: 2.3, hold: true, act: () => { m.music(''); far = G.mods.sound?.loop?.('siren', { vol: .12 }); } }),
    M({ t: 1.2, act: () => m.act(mack, 'mirror'), say: ['mack', '...Fitz.'] }),
    F({ t: 1.1, say: ['fitzy', 'Don\'t say it.'] }),
    road(0, 0, 3.4, out => out.set(wave.face.x, wave.face.y + 1.6, wave.face.z), { must: true, hold: true, fov: 50, t: 6.6, rise: 1.2, act: () => { m.music('chase'); wave = R.flood(30); const p = R.at(wave.d + 19, -4.4), q = R.at(wave.d - 3, 0); wave.face = { x: q.x, z: q.z, y: G.ground(q.x, q.z) }; far?.stop?.(); R.skip(wave.d - 23); R.speed(13); return p; }, say: ['cop', 'ALL UNITS! Pink truck! Big fuckin\' donut on the roof!'] }),
    road(30, -3.2, .7, truckAt(0, 1.4, -6), { fov: 40, t: 2.6, }),
    { free: true, wide: true, fov: 52, t: 2.4, must: true, act: () => { glass(true); R.bird(); }, pos(k, out) { G.camera.near = .11; R.seat(2.6 - k, 1.0, 7.5, out); }, aim(out) { const b = R.birds[0]; R.seat(0, 4.5, -12, out); if (b) { out.x += (b.px - out.x) * .35; out.y += (b.py - out.y) * .35; out.z += (b.pz - out.z) * .35; } } },
    M({ t: 1.2, say: ['mack', 'For DONUTS?'] }),
    F({ t: 1.5, act: () => m.act(fitzy, 'holler'), say: ['fitzy', 'It\'s a lot of donuts!'] }),
    both({ t: 2.3, must: true, act: () => { fitzy.hold('tommy'); m.act(fitzy, 'offer'); }, say: ['fitzy', 'Hold on, Mack. Take this.'] }),
    M({ t: 1.9, act: () => m.act(mack, 'accept'), say: ['mack', 'Where the fuck did you get that?'] }),
    F({ t: 1.2, act: () => m.act(fitzy, 'shrug'), say: ['fitzy', 'Came with the truck.'] }),
    M({ t: 1.3, say: ['mack', 'It\'s a DONUT truck!'] }),
    both({ t: 2.1, must: true, act: () => { fitzy.hold(''); mack.hold('tommy'); m.act(fitzy, 'gab'); }, say: ['fitzy', 'It was under the crullers! You want a receipt?'] }),
    M({ t: 1.2, say: ['mack', 'I\'m drivin\', Fitz!'] }),
    F({ t: 1.0, say: ['fitzy', 'No you\'re not.'] }),
    dash({ t: 2.1, must: true, act: () => { m.act(fitzy, 'press'); m.game.after(.38, () => { m.sfx('whoosh', { vol: .5 }); R.press(); mack.rim = -1; m.act(mack, 'lost'); m.game.after(.7, () => { if (!fitzy.freed) fitzy.rim = 1; m.sfx('punch', { vol: .5 }); }); }); } }),
    M({ t: 1.8, act: () => m.act(mack, 'lost'), say: ['mack', '...Where\'s my wheel?'] }),
    both({ t: 2.3, act: () => m.act(fitzy, 'holler'), say: ['fitzy', 'Used to be a driver\'s ed truck. Get in the back!'] }),
    M({ t: 1.8, say: ['mack', 'You can\'t drive! You got a HEARING!'] }),
    F({ t: 2.2, act: () => m.act(fitzy, 'holler'), say: ['fitzy', 'I HAD a hearing! SHOOT somebody, Mack!'] }),
  ], { showMe: false });

  far?.stop?.(); glass(true); mack.hold(''); mack.rim = -1; fitzy.rim = 1; let said = 0;
  Object.assign(R.lines, {
    kill() { m.bark('fitzy', KILL, 8); }, low() { m.bark('fitzy', ['We\'re losin\' the truck! Shoot FASTER!', 'There\'s more holes than donuts back there! DO somethin\'!'], 14); },
    ram() { m.bark('fitzy', ['He\'s humpin\' the truck, Mack! Get him off!', 'He HIT us! That\'s illegal!'], 10); }, bend(b) { m.bark('fitzy', b < 0 ? LEFT : RIGHT, 12); },
    air(two) { m.chat([['fitzy', two ? 'ANOTHER one! Who the fuck is payin\' for this?' : 'They brought a HELICOPTER! Shoot the fuckin\' helicopter!']]); },
    bird() { m.chat([['fitzy', 'You shot down a HELICOPTER!'], ['mack', 'I fuckin\' know!']]); },
  });
  R.gun(); G.emit('flash', {}); m.music('chase'); m.goal('Keep the cops off the truck', touch ? 'Right thumb aims. Left thumb fires.' : 'Mouse aims. Hold the button to fire.');
  let t = 0, laps = 0; await m.until(dt => {
    t += dt; if (!said && t > 9) { said = 1; m.chat([['mack', 'Which pedal are you USIN\'?'], ['fitzy', 'All of \'em!']]); }
    m.meter('truck', { label: 'Donut truck', value: R.health, tone: R.health < .35 ? 'bad' : 'gold' }); if (R.health <= 0) { m.meter('truck', null); m.fail('The donut truck is now mostly holes.', 'fitzy'); }
    if (R.left < TALK && !R.clear() && laps < 1 && R.again()) { laps++; m.bark('fitzy', ['They\'re still on us! I\'m goin\' around the block!', 'I missed the turn! I\'m goin\' around!'], 1); }
    return R.left < TALK && (R.clear() || laps >= 1);
  }, { kind: 'press', press() {} });
  m.meter('truck', null); await m.wait(1.2); m.v.ride = { kills: R.kills, health: R.health };

  fade(true, .25); await m.wait(.3); R.calm(); R.shed(); R.speed(11); m.music('comedy'); m.goal('Drive to Nana\'s', 'North End');
  const say = (who, line, o = {}) => (who === 'mack' ? M : F)({ t: 1.4, act: () => m.act(who === 'mack' ? mack : fitzy, o.do || 'gab'), ...o, say: [who, line] }), wide = line => both({ act: () => m.act(fitzy, 'gab'), say: ['fitzy', line] });
  await m.wait(.2); fade(false, .4);
  await m.scene({ at: m.mine(), yaw: 0 }, [
    road(30, 4.2, 1.2, truckAt(0, 1.6, 0), { fov: 34, t: 2.4 }),
    M({ t: 1.6, say: ['mack', 'You can pull over now. I\'ll drive.'] }),
    F({ t: 1.8, act: () => { m.sfx('crash', { vol: .35 }); m.act(fitzy, 'holler'); }, say: ['fitzy', 'Nah, I\'m gettin\' the hang of it.'] }),
    wide('Alright. Don\'t hit me. I gotta tell you somethin\'.'),
    say('fitzy', 'I owe fifty grand to Chip Worthington the Fourth. By Christmas. The prick\'s got a number in his name.'),
    say('mack', 'Who the fuck lends YOU fifty grand?'),
    say('fitzy', 'He asked for collateral. I was so hammered I thought it was a salad.'),
    say('mack', 'What did you put down, Fitzy?'),
    wide('So now he\'s flattenin\' Nana\'s building. For micro-lofts.'),
    say('mack', 'You dumb son of a bitch.'),
    say('fitzy', 'She don\'t know that part. You tell her, she\'ll bury me in the yard. She\'s got the spot picked out.'),
    road(36, -4, 1.4, truckAt(0, 1.6, 0), { fov: 36, t: 2.4, say: ['fitzy', 'You know what a micro-loft is? You can take a shit and fry an egg without standin\' up. Three grand a month.'] }),
    wide('So we get fifty grand. Or we piss him off so bad he leaves Boston.'),
    say('fitzy', 'I never made fifty grand in my life. But I been pissin\' people off since birth.'),
    say('fitzy', 'He tipped me in oat milk once. I\'d have burned his boat for less.'),
  ], { showMe: false });
  glass(true); fade(true, .3); await m.wait(.35); R.jump(); await m.wait(.15); await R.finish(); fade(false, .5); return true;
}

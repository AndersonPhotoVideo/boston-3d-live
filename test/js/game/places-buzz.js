import { createLens } from './places-lens.js';

const { sin, cos, min, max, exp, abs, hypot, floor, random } = Math;
const pick = l => l[floor(random() * l.length)];
export const DRUNK = 30, WRECKED = 65, FULL = 110;
const WEAR = .55, WORD = ['', 'Tipsy', 'Drunk', 'Wrecked'], WAY = [0, .16, .55, 1.05], BITE = [1, .62, .32, .2];
const SOSO = ["I'm fine. The sidewalk's the one that's moving.", 'I could eat a whole calzone. I could eat the guy who makes the calzone.', "Remind me to text my landlord. No. Don't. Take my phone.", 'I should call Nana. I should not call Nana.', 'Who put a curb here? There. And there.'];
const GONE = ['Thish city. Thish beautiful, shtupid city.', "I love that mailbox. He's always there for people.", "I'm not shlurring. You're lishtening crooked.", 'I had two beers. Two of each beer.', 'Okay. Feet. We talked about thish.'];
const LIT = ['Why is it called Dorchester. Who was Dorchester.', 'That pigeon has a job. You can tell by the walk.', 'Has the sky always been that far up?', 'I want a sub. I want a sub that has a smaller sub in it.', 'Somebody put every one of those bricks there. One guy. Tuesday. Brick.', "I'm not hungry. I'm whatever's after hungry.", 'We park on a driveway and drive on a parkway. ...Everybody has that one already, huh.', "I'm walking so good right now."];

export function createBuzz(G, { toast, sound, say }) {
  const lens = createLens(G), ui = () => G.mods.ui, was = { yaw: 0, pitch: 0, x: 0, z: 0, k: '' };
  let drunk = 0, high = 0, level = 0, wob = 0, owe = 0, owed = 0, talkAt = 14, folkAt = 6, callAt = 9, steer = 0, soft = 0, glow = 0, wheel = false, down = false;
  const free = () => !G.busy && !G.paused && (ui()?.screen || 'play') === 'play', still = () => G.busy === 'cut';
  const rank = () => drunk >= WRECKED ? 3 : drunk >= DRUNK ? 2 : drunk > 0 ? 1 : 0;

  function sip(n) {
    if (drunk >= 98 && G.busy !== 'story') { black(); return; }
    drunk = min(FULL, drunk + n); const now = rank(); if (now > level) toast(['', 'Tipsy. Your jokes just got better.', 'Drunk. Walk it off. Do not drive it off.', 'Wrecked. Water, food or a nap fixes this.'][now], 'beer', now > 1 ? 'bad' : 'info'); level = now; if (now > 1) talkAt = min(talkAt, 5);
  }
  function eat(k = 14) { drunk = max(0, drunk - k); level = rank(); }
  function nap() { drunk = high = level = 0; }
  function smoke(secs = 75) { high = min(150, high + secs); talkAt = min(talkAt, 6); }
  async function black() {
    if (down) return; down = true;
    try {
      await ui()?.fade?.(true, .7); sound('burp'); const I = G.host.inside; if (I.on) await I.leave?.(Object.keys(I.on.place.doors)[0]); drunk = 12; level = 1; const lost = min(G.cash, 10 + floor(random() * 30)); if (lost) G.spend(lost, 'Somewhere last night'); await new Promise(r => setTimeout(r, 900));
      toast(lost ? `You blacked out. You are $${lost} lighter and somebody drew on you.` : 'You blacked out. Somebody tucked you in with a traffic cone.', 'star', 'bad');
    } finally { await ui()?.fade?.(false, .9); down = false; }
  }

  function folk() {
    const list = G.life?.people?.list, talk = G.mods.talk; if (!list || !talk?.bark) return; let best = null, near = 9;
    for (const a of list) { if (a.body || !a.on) continue; const d = hypot(a.x - G.me.x, a.z - G.me.z); if (d < near && d > .8) { near = d; best = a; } }
    if (best) talk.bark(best, level > 1 ? 'drunk' : 'high');
  }

  function road(dt) {
    const inp = G.session?.input, c = G.session?.car; if (!inp || !c) return;
    if (!wheel) { wheel = true; steer = inp.steerCmd; G.mods.motors?.tune?.({ assist: 0 }); }
    steer += (inp.steerCmd - steer) * BITE[level]; inp.steerCmd = steer; if (abs(c.vx) > 5) c.heading += sin(wob * .9) * sin(wob * .37 + 1) * .1 * WAY[level] * dt * (G.reduced ? .5 : 1);
    if (level < 2 || G.busy || abs(c.vx) < 5) return; if ((callAt -= dt) <= 0) { callAt = 11 + random() * 6; if (!G.mods.law?.level) G.mods.law?.crime?.('dui'); }
  }
  function sober() { if (wheel) { wheel = false; G.mods.motors?.tune?.({ assist: 1 }); } }

  function sway(dt) {
    const s = G.state, moved = was.k === G.key ? hypot(s.x - was.x, s.z - was.z) : 0, dy = s.yaw - was.yaw, dp = s.pitch - was.pitch, wide = min(1, high / 12), lag = level > 1 ? [0, 0, .45, .62][level] : wide * .35;
    if (was.k === G.key && moved < 3 && abs(dy) < .6) { s.yaw -= dy * lag; s.pitch -= dp * lag; owe += dy * lag; owed += dp * lag; } else owe = owed = 0;
    const back = 1 - exp(-dt * (level > 2 ? 5 : 7)), a = owe * back, b = owed * back; s.yaw += a; s.pitch += b; owe -= a; owed -= b;
    const walk = .3 + .7 * min(1, moved / (dt || 1) / 2.4), k = WAY[level] * (level < 2 ? min(1, drunk / 12) : 1); s.yaw += (sin(wob * 1.3) + .5 * sin(wob * 2.1 + 2)) * k * walk * dt; s.pitch += cos(wob * 1.9) * .07 * k * dt;
    if (wide && moved > .001 && moved < 1) { s.x = was.x + (s.x - was.x) * (1 - .22 * wide); s.z = was.z + (s.z - was.z) * (1 - .22 * wide); }
  }

  G.on('busted', nap); G.on('wasted', nap); G.on('home', () => { was.k = ''; owe = owed = 0; });
  return {
    sip, eat, nap, smoke, lens, get drunk() { return drunk; }, get high() { return high; }, get level() { return level; }, get word() { return WORD[level]; }, set(d = 0, h = 0) { drunk = d; high = h; level = rank(); talkAt = min(talkAt, 4); },
    water() { drunk = level = 0; }, food: n => high > 0 ? n * 1.6 : n,
    tick(dt) {
      wob += dt; const s = G.state;
      if (drunk > 0) { drunk = max(0, drunk - dt * WEAR); const now = rank(); if (now !== level) { level = now; if (!now) toast('Sober. It is worse.', 'heart', 'info', true); } }
      if (high > 0) { high = max(0, high - dt); if (!high) toast('And you are back. Everything is regular size again.', 'heart', 'info', true); }
      soft += ((still() || G.reduced ? 0 : max(0, min(1, (drunk - 45) / 30))) - soft) * (1 - exp(-dt * 1.5)); glow += ((still() ? 0 : min(1, high / 14)) - glow) * (1 - exp(-dt * .9));
      if (soft > .01 || glow > .01) lens.set({ ghost: soft * .013, soft: soft * .0016, rich: glow * .42, wide: G.reduced ? 0 : glow * (.2 + .05 * sin(wob * .5)) }); else if (lens.on) lens.off();
      if (!drunk && !high) { sober(); was.k = ''; return; }
      if (G.me.car && level && !G.held) road(dt); else sober();
      if (!G.me.car && !G.reduced && !still() && G.busy !== 'places' && G.me.free && !G.held) sway(dt); was.x = s.x; was.z = s.z; was.yaw = s.yaw; was.pitch = s.pitch; was.k = G.key;
      if (!free()) return;
      if ((level > 1 || high > 0) && (talkAt -= dt) <= 0) { talkAt = 26 + random() * 18; if (!ui()?.talking && !G.mods.law?.level) { if (level > 2) say('mack', pick(GONE), { ms: 2600, soft: true }); else if (level > 1) say('mack', pick(SOSO), { ms: 2600, soft: true }); else say('mack', pick(LIT), { ms: 3000, soft: true }); } }
      if ((level > 1 || high > 0) && !G.me.car && !G.me.inside && (folkAt -= dt) <= 0) { folkAt = 9 + random() * 7; folk(); }
    },
  };
}

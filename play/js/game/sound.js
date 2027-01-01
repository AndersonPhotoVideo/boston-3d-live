import { TRACKS, band } from './sound-music.js';
import { createShelf } from './sound-voice.js';
import { createCity } from './sound-city.js';

const { sin, cos, min, max, hypot, random, PI } = Math;
const ROBOT = true, PATIENCE = 1.5, LOUD = 1.2;
const VOICES = {
  mack: [1, 1.08], fitzy: [1.12, 1.22, 'm'], dot: [1.35, .95, 'f'], prof: [1.3, 1.3, 'm'], duggan: [.92, 1.05, 'f'], chip: [1.05, .92, 'm'],
  goon: [.45, .85, 'm'], bouncer: [.4, .8, 'm'], clerk: [.9, .85, 'f'], cop: [.7, 1.05, 'm'], redcoat: [.85, .9, 'gb'], jogger: [1.1, 1.3, 'f'],
};
const LIKE = { passerby: 'fitzy', richie: 'fitzy', baker: 'dot', bride: 'dot', fan: 'dot', cakelady: 'dot', hinges: 'prof', sailor: 'prof', statue: 'prof', runner: 'chip', gary: 'clerk', cashguard: 'duggan', fedguard: 'duggan', desk: 'clerk', teller: 'clerk' };

export function create(G) {
  const cfg = G.keep('sound', { on: true, music: true, speech: true, vol: .8, city: .8 });
  let ctx = null, master, fx, tune, hiss, muffled = false, wanted = null, playing = null, talking = 0, line = null;
  const loops = new Set(), shelf = createShelf(G, () => ctx), city = createCity(G, { cfg, state: () => ({ on: cfg.on, talking: talking > 0, aired, muffled }) });

  let heard = -1, stuck = 0, retry = 0, revived = 0;
  function lose() {
    const old = ctx; for (const l of loops) l.lose(); try { playing?.stop(); } catch {} playing = null; line = null; talking = 0; city.reset(); ctx = null; heard = -1; stuck = 0; revived++; if (old.state !== 'closed') old.close().catch(() => {});
  }
  function guard(dt) {
    if (!ctx || document.hidden) return; if (ctx.currentTime !== heard) { heard = ctx.currentTime; stuck = 0; return; }
    stuck += dt; if ((retry -= dt) > 0 || ctx.state === 'closed') return; retry = 1; ctx.resume().catch(() => {});
  }
  function wake() {
    if (ctx && (ctx.state === 'closed' || stuck > 3 && ctx.currentTime === heard)) lose();
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return ctx; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A || navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    try {
      if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch {}
      ctx = new A({ latencyHint: 'interactive' });
      const squash = ctx.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 5; squash.attack.value = .004; squash.release.value = .16;
      master = ctx.createGain(); fx = ctx.createGain(); tune = ctx.createGain(); fx.connect(master); tune.connect(master); master.connect(squash); squash.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
      city.start(ctx, master); apply(true); if (wanted) begin();
    } catch (e) { ctx = null; console.warn('sound', e); }
    return ctx;
  }
  for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, wake, true);
  for (const t of ['pageshow', 'focus']) addEventListener(t, () => { if (ctx && !document.hidden) wake(); });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { ctx.suspend(); window.speechSynthesis?.cancel(); } else ctx.resume().catch(() => {}); });

  function apply(now = false) {
    if (!cfg.speech || !cfg.on) hush();
    if (!ctx) return; const t = ctx.currentTime, k = now ? .001 : .08;
    master.gain.setTargetAtTime(cfg.on ? cfg.vol * .9 : 0, t, k); fx.gain.setTargetAtTime(muffled ? .5 : 1, t, k);
    tune.gain.setTargetAtTime(!cfg.music || aired ? 0 : (talking > 0 ? .16 : .42) * (muffled ? .45 : 1), t, talking > 0 ? .08 : .35);
    if (cfg.music && wanted && !playing) begin(); if (!cfg.music && playing) end();
  }

  const env = (g, t, peak, attack, dur) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(.0006, t + dur); };
  const tone = (o, type, f0, f1, at, dur, gain, attack = .004) => { const s = ctx.createOscillator(), g = ctx.createGain(), t = o.t + at; s.type = type; s.frequency.setValueAtTime(f0 * o.rate, t); if (f1 !== f0) s.frequency.exponentialRampToValueAtTime(f1 * o.rate, t + dur); env(g, t, gain, attack, dur); s.connect(g); g.connect(o.out); s.start(t); s.stop(t + dur + .03); return s; };
  const wash = (o, kind, f0, f1, q, at, dur, gain, attack = .003) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = o.t + at; s.buffer = hiss; s.loop = true; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(f0 * o.rate, t); f.frequency.exponentialRampToValueAtTime(f1 * o.rate, t + dur); env(g, t, gain, attack, dur); s.connect(f); f.connect(g); g.connect(o.out); s.start(t, random()); s.stop(t + dur + .03); };
  const voice = (o, f, form, at, dur, gain, bend = 1, wob = 0) => {
    const s = ctx.createOscillator(), a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = o.t + at; s.type = 'sawtooth'; s.frequency.setValueAtTime(f * o.rate, t); s.frequency.linearRampToValueAtTime(f * bend * o.rate, t + dur);
    if (wob) { const l = ctx.createOscillator(), d = ctx.createGain(); l.frequency.value = wob; d.gain.value = f * .07; l.connect(d); d.connect(s.frequency); l.start(t); l.stop(t + dur); }
    a.type = b.type = 'bandpass'; a.frequency.value = form[0]; b.frequency.value = form[1]; a.Q.value = 5; b.Q.value = 7; env(g, t, gain, .02, dur); s.connect(a); s.connect(b); a.connect(g); b.connect(g); g.connect(o.out); s.start(t); s.stop(t + dur + .03);
  };

  const KIT = {
    tick: o => tone(o, 'square', 1500, 900, 0, .035, .12),
    coin: o => { tone(o, 'triangle', 1568, 1568, 0, .09, .3); tone(o, 'triangle', 2349, 2349, .07, .32, .34); tone(o, 'sine', 4698, 4698, .07, .18, .1); wash(o, 'highpass', 7000, 9000, 1, .07, .06, .08); },
    buy: o => { wash(o, 'bandpass', 2600, 1800, 3, 0, .05, .4); wash(o, 'bandpass', 2200, 1500, 3, .09, .05, .4); tone(o, 'triangle', 2093, 2093, .16, .5, .24); tone(o, 'sine', 3136, 3136, .16, .6, .16); },
    deny: o => { tone(o, 'square', 170, 160, 0, .13, .22); tone(o, 'square', 128, 118, .15, .24, .24); },
    pass: o => [[392, 0], [494, .1], [587, .2], [784, .3], [740, .46], [784, .56]].forEach(([f, a]) => { tone(o, 'sawtooth', f, f, a, a > .5 ? .7 : .15, .13, .01); tone(o, 'square', f * 1.5, f * 1.5, a, a > .5 ? .6 : .12, .05, .01); }),
    fail: o => [[311, 0], [294, .26], [277, .52], [233, .78]].forEach(([f, a], i) => { tone(o, 'sawtooth', f, i === 3 ? f * .72 : f * .985, a, i === 3 ? 1.1 : .27, .2, .02); tone(o, 'square', f / 2, i === 3 ? f * .36 : f / 2, a, i === 3 ? 1.1 : .27, .12, .02); }),
    star: o => { tone(o, 'square', 620, 930, 0, .16, .2); tone(o, 'square', 930, 620, .17, .2, .2); },
    horn: o => { tone(o, 'sawtooth', 392, 390, 0, .34, .2, .01); tone(o, 'sawtooth', 494, 492, 0, .34, .2, .01); },
    honk: o => { voice(o, 330, [700, 1500], 0, .16, .9, .8); voice(o, 300, [620, 1350], .2, .24, 1, .7); },
    neigh: o => { voice(o, 880, [1100, 2500], 0, 1.05, .9, .42, 13); wash(o, 'bandpass', 900, 400, 2, .95, .4, .3); },
    crash: o => { wash(o, 'lowpass', 3200, 180, 1, 0, .55, .95); tone(o, 'triangle', 120, 38, 0, .3, .8); wash(o, 'bandpass', 4200, 2600, 6, .05, .45, .35); [713, 1127, 1790].forEach((f, i) => tone(o, 'square', f, f * .97, .02 + i * .03, .24, .06)); },
    glass: o => { wash(o, 'highpass', 5200, 8000, 1, 0, .22, .5); for (let i = 0; i < 9; i++) { const f = 2300 + random() * 4200; tone(o, 'sine', f, f * .98, random() * .38, .1 + random() * .2, .11); } },
    boom: o => { tone(o, 'sine', 95, 24, 0, 1.2, 1.1); wash(o, 'lowpass', 1400, 60, 1, 0, 1.6, 1.1, .008); wash(o, 'lowpass', 500, 40, 1, .2, 1.9, .5, .1); wash(o, 'highpass', 3000, 900, 1, 0, .1, .5); },
    whoosh: o => wash(o, 'bandpass', 380, 2600, 1.4, 0, .34, .6, .13),
    camera: o => { wash(o, 'highpass', 4200, 3000, 1, 0, .035, .5); wash(o, 'bandpass', 2300, 1700, 2, .07, .06, .5); tone(o, 'sine', 5200, 9000, .12, .5, .025, .1); },
    phone: o => [0, .16, .42, .58].forEach((a, i) => { tone(o, 'triangle', i % 2 ? 1319 : 1047, i % 2 ? 1319 : 1047, a, .13, .26); tone(o, 'square', i % 2 ? 2637 : 2093, i % 2 ? 2637 : 2093, a, .08, .03); }),
    punch: o => { tone(o, 'sine', 190, 52, 0, .15, 1); wash(o, 'lowpass', 2400, 260, 1, 0, .11, .8); },
    splash: o => { wash(o, 'lowpass', 2800, 380, 1, 0, .75, .8, .01); for (let i = 0; i < 6; i++) tone(o, 'sine', 420 + random() * 500, 900 + random() * 700, .16 + random() * .5, .07, .12); },
    cheer: o => { for (let i = 0; i < 9; i++) voice(o, 190 + random() * 240, [750 + random() * 200, 1250], random() * .2, 1.1 + random() * .6, .2, 1.25, 5); wash(o, 'bandpass', 1200, 1900, .7, 0, 1.8, .4, .2); },
    boo: o => { for (let i = 0; i < 8; i++) voice(o, 110 + random() * 80, [330, 720], random() * .25, 1.2 + random() * .5, .34, .8, 4); },
    'engine-start': o => { for (let i = 0; i < 5; i++) wash(o, 'bandpass', 420, 300, 4, i * .11, .09, .7); tone(o, 'sawtooth', 48, 120, .56, .28, .5, .02); tone(o, 'sawtooth', 120, 62, .82, .7, .4, .02); wash(o, 'lowpass', 900, 240, 1, .56, .8, .4, .03); },
    boost: o => { wash(o, 'bandpass', 700, 5200, 1.2, 0, .9, .7, .05); tone(o, 'sawtooth', 130, 560, 0, .8, .16, .05); },
    shot: o => { wash(o, 'lowpass', 6500, 260, 1, 0, .16, .8); tone(o, 'sine', 170, 60, 0, .13, .7); },
    door: o => { wash(o, 'bandpass', 700, 260, 2, 0, .12, .7); tone(o, 'sine', 110, 60, .02, .14, .6); },
    dice: o => { for (let i = 0; i < 6; i++) wash(o, 'bandpass', 2200 + random() * 1400, 1700, 6, i * .06 + random() * .03, .03, .6); },
    burp: o => voice(o, 92, [420, 900], 0, .7, 1.2, .62, 22),
    fart: o => voice(o, 74, [190, 480], 0, .6, 1.5, 1.35, 31),
    quack: o => voice(o, 420, [1100, 2100], 0, .18, .8, .7),
    bark: o => { voice(o, 260, [700, 1400], 0, .12, 1, .6); voice(o, 280, [760, 1500], .22, .13, 1, .55); },
    punchline: o => { tone(o, 'sine', 170, 80, 0, .1, .7); tone(o, 'sine', 130, 60, .14, .12, .7); wash(o, 'highpass', 6000, 7000, 1, .3, .6, .35); },
  };
  KIT.gobble = o => { for (let i = 0; i < 7; i++) voice(o, 520 - i * 24, [900, 1700], i * .06, .06, .6, .7); };
  KIT.squeal = o => { wash(o, 'bandpass', 1050, 760, 9, 0, .7, .9, .03); };

  KIT.squeak = o => { tone(o, 'triangle', 2050, 2520, 0, .09, .5, .012); tone(o, 'sine', 4120, 4950, .01, .07, .12, .01); tone(o, 'triangle', 2380, 1980, .1, .11, .32, .015); wash(o, 'bandpass', 3100, 3700, 14, 0, .16, .16, .01); };
  KIT.quarters = o => { for (let i = 0; i < 34; i++) { const f = 2600 + random() * 3600, at = Math.pow(random(), 1.5) * 1.9; tone(o, 'triangle', f, f * .985, at, .05 + random() * .12, .11); if (i % 3 === 0) tone(o, 'sine', f * 1.51, f * 1.5, at, .16, .05); } wash(o, 'highpass', 4200, 5200, 1, 0, 1.7, .2, .06); };
  KIT.shred = o => { wash(o, 'bandpass', 900, 520, 2, 0, .45, .7, .03); tone(o, 'sawtooth', 92, 70, 0, .42, .3, .02); };

  function ear(at) {
    if (!at) return [1, 0];
    const p = G.here(at), dx = p.x - G.me.x, dz = p.z - G.me.z, d = hypot(dx, dz), side = d > .5 ? (dx * cos(G.me.yaw) + dz * sin(G.me.yaw)) / d : 0;
    if (!Number.isFinite(d) || !Number.isFinite(side)) return [0, 0];
    return [min(1, 9 / (9 + max(0, d - 4))) * max(0, 1 - d / 260), max(-.85, min(.85, side * min(1, d / 6)))];
  }
  function seat(at, vol) {
    const g = ctx.createGain(), [a, p] = ear(at); g.gain.value = a * vol; let pan = null;
    if (at && ctx.createStereoPanner) { pan = ctx.createStereoPanner(); pan.pan.value = p; g.connect(pan); pan.connect(fx); } else g.connect(fx);
    return { g, pan };
  }
  const last = new Map();
  function play(name, { at = null, vol = 1, rate = 1 } = {}) {
    if (!cfg.on || !wake() || !KIT[name]) { if (ctx && !KIT[name]) console.warn('sound ' + name); return; }
    const now = ctx.currentTime; if (now - (last.get(name) ?? -9) < .028) return; last.set(name, now); if (name !== 'tick') city.dip();
    if (at && ear(at)[0] < .01) return; const { g } = seat(at, vol); KIT[name]({ t: now + .002, out: g, rate }); setTimeout(() => g.disconnect(), 3200);
  }
  const DRONE = {
    siren(out, stop) { const s = ctx.createOscillator(), l = ctx.createOscillator(), d = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.type = 'square'; s.frequency.value = 900; l.type = 'triangle'; l.frequency.value = .28; d.gain.value = 420; f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = .8; g.gain.value = .22; l.connect(d); d.connect(s.frequency); s.connect(f); f.connect(g); g.connect(out); stop.push(s, l); },
    yelp(out, stop) { DRONE.siren(out, stop); stop[1].frequency.value = 3.2; },
    horn(out, stop) { for (const f of [392, 494]) { const s = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.type = 'sawtooth'; s.frequency.value = f; b.type = 'lowpass'; b.frequency.value = 2600; g.gain.value = .17; s.connect(b); b.connect(g); g.connect(out); stop.push(s); } },
    boost(out, stop) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = .8; g.gain.value = .5; s.connect(f); f.connect(g); g.connect(out); stop.push(s); },
    fire(out, stop) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), l = ctx.createOscillator(), d = ctx.createGain(), g = ctx.createGain(); s.buffer = hiss; s.loop = true; s.playbackRate.value = .5; f.type = 'lowpass'; f.frequency.value = 800; l.frequency.value = 7; d.gain.value = .15; g.gain.value = .5; l.connect(d); d.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); stop.push(s, l); },
    chopper(out, stop) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), l = ctx.createOscillator(), d = ctx.createGain(), g = ctx.createGain(); s.buffer = hiss; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; l.type = 'sawtooth'; l.frequency.value = 11; d.gain.value = .5; g.gain.value = .5; l.connect(d); d.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); stop.push(s, l); },
    trolley(out, stop) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), l = ctx.createOscillator(), d = ctx.createGain(), g = ctx.createGain(); s.buffer = hiss; s.loop = true; s.playbackRate.value = .42; f.type = 'lowpass'; f.frequency.value = 340; f.Q.value = 2.2; l.type = 'square'; l.frequency.value = 9; d.gain.value = .16; g.gain.value = .5; l.connect(d); d.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); stop.push(s, l); },
    crowd(out, stop) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; s.loop = true; s.playbackRate.value = .6; f.type = 'bandpass'; f.frequency.value = 560; f.Q.value = 1.1; g.gain.value = .35; s.connect(f); f.connect(g); g.connect(out); stop.push(s); },
  };
  function loop(name, { at = null, vol = 1 } = {}) {
    let node = null, over = false; const l = { at, level: vol, lose() { node = null; }, start() { if (node || over || !ctx) return; const { g, pan } = seat(this.at, 0), stop = []; (DRONE[name] || DRONE.crowd)(g, stop); for (const s of stop) { s.start(); } node = { g, pan, stop }; this.tune(); }, tune() { if (!node) return; const [a, p] = ear(this.at), t = ctx.currentTime; node.g.gain.setTargetAtTime(a * this.level * (G.paused ? 0 : 1), t, .04); node.pan?.pan.setTargetAtTime(p, t, .08); } };
    loops.add(l); if (cfg.on && wake()) l.start();
    return { move(s) { l.at = s; }, vol(v) { l.level = v; l.tune(); }, stop() { if (over) return; over = true; loops.delete(l); if (!node) return; const n = node; n.g.gain.setTargetAtTime(0, ctx.currentTime, .03); setTimeout(() => { for (const s of n.stop) try { s.stop(); } catch {} n.g.disconnect(); }, 220); } };
  }

  function begin() { if (!ctx || !cfg.music || playing || !TRACKS[wanted]) return; playing = band(ctx, hiss, tune, TRACKS[wanted]); if (!aired) air(false); }
  let aired = false;
  function air(on) { if (G.me.car) G.session?.tunes?.(on); G.emit('airwaves', on); }
  addEventListener('radio', e => { const { on, hand } = e.detail, was = aired; if (hand) aired = !!on; else if (on && playing && !aired) air(false); if (aired !== was) apply(); });
  function end() { playing?.stop(); playing = null; }
  function music(name = null) { if (name === wanted && (playing || !name)) return; if (name && !wanted && aired) { aired = false; apply(); } wanted = name; end(); if (name) { if (wake()) begin(); } else if (!aired) air(true); }

  const synth = window.speechSynthesis; let cast = null;
  function voices() {
    if (cast?.size) return cast; const all = synth?.getVoices?.().filter(v => /^en/i.test(v.lang)) || []; if (!all.length) return new Map(); cast = new Map();
    const she = /samantha|victoria|zira|jenny|aria|female|karen|moira|tessa|susan|hazel|ava|allison/i, he = /alex|daniel|fred|david|mark|guy|male|aaron|arthur|tom|ralph|rishi/i, us = v => /US/i.test(v.lang) ? 0 : 1, local = [...all].sort((a, b) => us(a) - us(b));
    const m = local.filter(v => he.test(v.name) && !she.test(v.name)), f = local.filter(v => she.test(v.name)), gb = all.filter(v => /GB/i.test(v.lang)); let i = 0, j = 0;
    for (const [who, [, , kind]] of Object.entries(VOICES)) cast.set(who, kind === 'f' ? f[i++ % f.length] : kind === 'gb' ? gb[0] : kind === 'm' ? m[j++ % m.length] : null);
    return cast;
  }
  synth?.addEventListener?.('voiceschanged', () => { cast = null; });
  function speak(text, { who = '' } = {}) {
    hush(); const tape = cfg.on && cfg.speech && shelf.find(who, text); if (!tape || !wake()) { robot(text, who); return 0; }
    const mine = line = { text, who, on: true, secs: tape.secs, at: 0, from: 0, wait: 0, buf: null, src: null, out: null }; talking = tape.secs; apply();
    shelf.get(tape.id).then(buf => { if (line !== mine) return; if (!buf) { robot(text, who); return; } mine.buf = buf; if (!G.paused) roll(mine); shelf.next(tape.id); }); return tape.secs;
  }
  function roll(l) {
    const s = l.src = ctx.createBufferSource(), g = l.out = ctx.createGain(); s.buffer = l.buf; g.gain.value = LOUD; s.connect(g); g.connect(master); l.from = ctx.currentTime - l.at; s.start(0, l.at);
    s.onended = () => { g.disconnect(); if (l.src !== s) return; l.src = null; l.on = false; if (line === l) { line = null; talking = .01; } };
  }
  function mouth() {
    const l = line; if (!l?.src || !l.buf || !ctx) return null; const b = l.buf, d = b.getChannelData(0), at = ctx.currentTime - l.from, rms = (t, w) => { const i = max(0, Math.floor(t * b.sampleRate)), n = Math.floor(w * b.sampleRate); let s = 0, k = 0; for (let e = i; e < i + n && e < d.length; e += 16) { s += d[e] * d[e]; k++; } return Math.sqrt(s / (k || 1)); };
    if (!l.peak) { l.peak = .02; for (let t = 0; t < b.duration; t += .05) l.peak = max(l.peak, rms(t, .05)); } const v = rms(at + .02, .045) / l.peak; return min(1, max(0, (v - .10) * 1.7));
  }
  function cut(l) { const s = l.src, t = ctx.currentTime; if (!s) return; l.at = min(l.buf.duration, max(0, t - l.from)); l.src = null; l.out.gain.setTargetAtTime(0, t, .012); s.stop(t + .06); }
  function robot(text, who) {
    line = null; talking = 1.2 + text.length * .05; apply(); if (!ROBOT || who === 'mack' || !cfg.on || !cfg.speech || !synth || navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try {
      const u = new SpeechSynthesisUtterance(text.replace(/[*_]/g, '')), [pitch, rate] = VOICES[who = LIKE[who] || who] || [1, 1]; Object.assign(u, { pitch, rate, volume: min(1, cfg.vol * 1.1), lang: 'en-US' }); const v = voices().get(who); if (v) u.voice = v;
      const mine = line = { text, on: false, t: performance.now() }; u.onstart = () => { mine.on = true; }; u.onend = u.onerror = () => { mine.on = false; if (line === mine) line = null; }; synth.speak(u);
    } catch {}
  }
  function hush() { if (line?.src) cut(line); line = null; if (talking > 0) { talking = .01; } if (synth?.speaking || synth?.pending) synth.cancel(); }

  G.on('pause', on => { for (const l of loops) l.tune(); if (on) synth?.pause?.(); else synth?.resume?.(); if (line?.buf) { if (on) cut(line); else if (!line.src) roll(line); } if (G.me.car) { G.session?.hush?.(on); if (!on && playing && !aired) G.session?.tunes?.(false); } });
  let beat = 0;
  function update(dt) {
    guard(dt); city.update(dt);
    if (line?.secs && !line.buf && (line.wait += dt) > PATIENCE) robot(line.text, line.who);
    if (talking > 0 && !line?.on) { talking -= dt; if (talking <= 0) { talking = 0; apply(); } }
    if (!ctx || (beat -= dt) > 0) return; beat = .07; for (const l of loops) { l.start(); l.tune(); }
  }
  return { play, loop, music, speak, mouth, hush, apply, update, speaking: t => !!(line?.on && line.text === t), aloud: t => !!(line?.on && line.text === t && (!line.secs || line.src)), get tapes() { return shelf; }, get city() { return city; }, get talking() { return talking > 0; }, quiet(v) { muffled = v; apply(); }, names: Object.keys(KIT), get now() { return wanted; }, get revived() { return revived; }, get awake() { return ctx?.state === 'running'; }, get bus() { return ctx && { ctx, fx, out: master }; } };
}

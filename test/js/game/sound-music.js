const hz = n => 440 * 2 ** ((n - 69) / 12);
const bar = text => text.trim().split(/\s+/).map(t => t === '.' ? null : t === '-' ? -1 : +t);

export const TRACKS = {
  title: { bpm: 112, div: 3, steps: 6, swing: 0, root: 62, chords: [[0, 4, 7], [0, 4, 7], [5, 9, 12], [7, 11, 14], [-3, 0, 4], [5, 9, 12], [7, 11, 14], [0, 4, 7]], lead: 'squeeze',
    tune: [bar('7 9 11 12 . 11'), bar('9 7 4 7 . .'), bar('9 11 12 14 . 12'), bar('11 9 7 2 . .'), bar('4 7 9 12 11 9'), bar('9 12 14 17 16 14'), bar('11 14 11 9 7 6'), bar('7 . 7 0 . .')], bass: 'oom', drums: { kick: '100100', clap: '000100', hat: '001001' }, strum: '011011' },
  comedy: { bpm: 126, div: 4, steps: 8, swing: .16, root: 58, chords: [[0, 4, 7], [7, 11, 14], [0, 4, 7], [2, 6, 9]], lead: 'reed',
    tune: [bar('0 . 4 3 4 . 7 .'), bar('9 . 8 9 . 7 . .'), bar('12 . 11 12 . 7 4 .'), bar('6 . 9 . 2 . . .')], bass: 'tuba', drums: { kick: '10001000', hat: '00100010', wood: '00010011' }, strum: '00100010' },
  tension: { bpm: 92, div: 4, steps: 8, swing: 0, root: 50, chords: [[0, 3, 7], [0, 3, 8], [0, 3, 7], [-1, 3, 6]], lead: 'glass',
    tune: [bar('12 . . . 15 . . .'), bar('. . 14 . . . . .'), bar('12 . . . 19 . . .'), bar('. . 18 . . . . .')], bass: 'pulse', drums: { kick: '10010000', tock: '10101010' }, strum: '' },
  heist: { bpm: 118, div: 4, steps: 8, swing: .22, root: 45, chords: [[0, 3, 7, 10], [5, 8, 12, 15], [0, 3, 7, 10], [7, 11, 14, 17]], lead: 'mute',
    tune: [bar('. . 12 15 . 17 . 15'), bar('. . . 12 . . . .'), bar('. 10 12 . 15 . 18 17'), bar('15 . 12 . 11 . . .')], bass: 'walk', drums: { snap: '00100010', hat: '10011001', kick: '10000100' }, strum: '00010000' },
  chase: { bpm: 172, div: 4, steps: 8, swing: 0, root: 52, chords: [[0, 7, 12], [0, 7, 12], [5, 12, 17], [3, 10, 15], [0, 7, 12], [8, 15, 20], [5, 12, 17], [7, 14, 19]], lead: 'whistle',
    tune: [bar('12 15 19 15 12 15 19 22'), bar('19 17 15 17 19 . . .'), bar('17 20 24 20 17 20 24 27'), bar('22 19 15 19 22 . 19 .'), bar('12 15 19 15 24 22 19 15'), bar('20 24 27 24 20 . 19 20'), bar('17 20 24 20 17 15 14 17'), bar('19 23 26 23 19 . . .')], bass: 'drive', drums: { kick: '10100110', snare: '00100010', hat: '11111111' }, strum: 'power' },
  victory: { bpm: 132, div: 3, steps: 6, swing: 0, root: 67, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], lead: 'squeeze',
    tune: [bar('0 4 7 12 11 12'), bar('14 12 9 5 9 12'), bar('11 14 17 16 14 11'), bar('12 . 7 12 . .')], bass: 'oom', drums: { kick: '100100', clap: '001001', hat: '111111' }, strum: '011011' },
};

export function band(ctx, hiss, out, k) {
  const room = ctx.createGain(), beat = 60 / k.bpm, step = k.div === 3 ? beat / 3 : beat / 2, live = new Set();
  room.gain.value = 1; room.connect(out);
  const crunch = ctx.createWaveShaper(), cab = ctx.createBiquadFilter(), drive = ctx.createGain(); crunch.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 5)); cab.type = 'lowpass'; cab.frequency.value = 2400; drive.gain.value = .13; crunch.connect(cab); cab.connect(drive); drive.connect(room);
  const keep = s => { live.add(s); s.onended = () => live.delete(s); return s; };
  function note(type, f, t, dur, gain, { attack = .006, cut = 0, q = 1, vib = 0, to = room, hold = .7, detune = 0 } = {}) {
    const s = keep(ctx.createOscillator()), g = ctx.createGain(); s.type = type; s.frequency.value = f; s.detune.value = detune;
    if (vib) { const l = ctx.createOscillator(), d = ctx.createGain(); l.frequency.value = 5.6; d.gain.value = vib; l.connect(d); d.connect(s.detune); l.start(t); l.stop(t + dur); }
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.setTargetAtTime(gain * hold, t + attack, dur * .4); g.gain.setTargetAtTime(.0001, t + dur * .82, dur * .07);
    if (cut) { const c = ctx.createBiquadFilter(); c.type = 'lowpass'; c.frequency.setValueAtTime(cut, t); c.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .35), t + dur); c.Q.value = q; s.connect(c); c.connect(g); } else s.connect(g);
    g.connect(to); s.start(t); s.stop(t + dur + .06);
  }
  function hit(kind, f, q, t, dur, gain) { const s = keep(ctx.createBufferSource()), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; b.type = kind; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(b); b.connect(g); g.connect(room); s.start(t, Math.random()); s.stop(t + dur + .02); }
  const thud = (t, gain = .8) => { const s = keep(ctx.createOscillator()), g = ctx.createGain(); s.frequency.setValueAtTime(135, t); s.frequency.exponentialRampToValueAtTime(44, t + .1); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); s.connect(g); g.connect(room); s.start(t); s.stop(t + .24); };
  const DRUM = {
    kick: t => thud(t), clap: t => { hit('bandpass', 1500, 1, t, .1, .5); hit('bandpass', 1700, 1, t + .013, .12, .4); }, snare: t => { hit('highpass', 1500, .7, t, .13, .45); note('triangle', 190, t, .09, .3); }, hat: t => hit('highpass', 8200, 1, t, .035, .13),
    wood: t => note('sine', 880 + Math.random() * 40, t, .05, .28, { hold: .1 }), tock: t => note('square', 1900, t, .025, .05, { hold: .1 }), snap: t => { hit('bandpass', 2300, 5, t, .07, .85); },
  };
  const LEAD = {
    squeeze: (f, t, d) => { note('sawtooth', f, t, d, .075, { attack: .02, cut: 3400, detune: -7 }); note('square', f, t, d, .05, { attack: .02, cut: 2600, detune: 8 }); note('sawtooth', f * 2, t, d, .02, { attack: .02, cut: 4200 }); },
    whistle: (f, t, d) => { note('sine', f * 4, t, d, .11, { attack: .012, vib: 14 }); note('triangle', f * 2, t, d, .05, { attack: .012 }); },
    reed: (f, t, d) => note('square', f * 2, t, d * .75, .085, { attack: .012, cut: 1900, q: 3 }),
    glass: (f, t, d) => { note('sine', f * 2, t, d * 3, .12, { hold: .3 }); note('sine', f * 5.02, t, d * 2, .025, { hold: .1 }); },
    mute: (f, t, d) => note('sawtooth', f * 2, t, d * .7, .1, { cut: 1500, q: 6, attack: .015 }),
  };
  const BASS = {
    oom: (c, i, t) => { if (i % 3 === 0) note('triangle', hz(k.root + c[i ? 2 : 0] - 24), t, step * 2.2, .42, { hold: .5 }); },
    tuba: (c, i, t) => { if (i % 4 === 0) note('sawtooth', hz(k.root + c[i ? 2 : 0] - 24), t, step * 1.7, .34, { cut: 520, attack: .025 }); },
    pulse: (c, i, t) => note('sawtooth', hz(k.root + c[0] - 12), t, step * .7, i % 2 ? .1 : .19, { cut: 340, q: 4 }),
    walk: (c, i, t) => { if (i % 2 === 0) note('triangle', hz(k.root + [c[0], c[1], c[2], c[2] + 1][i / 2] - 12), t, step * 1.8, .46, { cut: 700, hold: .4 }); },
    drive: (c, i, t) => note('sawtooth', hz(k.root + c[0] - 12), t, step * .85, .2, { cut: 620 }),
  };
  let i = 0, n = 0, next = ctx.currentTime + .08, over = false;
  function schedule() {
    if (ctx.state !== 'running') return; if (next < ctx.currentTime - .2) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .45) {
      const t = next + (i % 2 ? step * k.swing : 0), chord = k.chords[n % k.chords.length], round = Math.floor(n / k.chords.length), phrase = k.tune[n % k.tune.length], lean = round % 4 === 3;
      for (const [name, on] of Object.entries(k.drums)) if (on[i] === '1' && !(lean && name !== 'kick' && name !== 'tock')) DRUM[name](t);
      BASS[k.bass](chord, i, t);
      if (k.strum === 'power') { if (i % 2 === 0 || i === 7) for (const c of chord) note('sawtooth', hz(k.root + c), t, step * (i === 6 ? 1.8 : .9), .3, { to: crunch }); }
      else if (k.strum[i] === '1') chord.forEach((c, j) => note('triangle', hz(k.root + c), t + j * .012, step * .7, .1, { hold: .2 }));
      const m = phrase[i]; if (m !== null && m >= 0 && !(round % 3 === 2 && n % 2)) { let d = 1; while (phrase[i + d] === null && i + d < k.steps) d++; LEAD[k.lead](hz(k.root + m), t, step * Math.min(d, 3) * .95); }
      next += step; if (++i >= k.steps) { i = 0; n++; }
    }
  }
  const timer = setInterval(schedule, 110); schedule();
  return { stop() { if (over) return; over = true; clearInterval(timer); room.gain.setTargetAtTime(0, ctx.currentTime, .12); setTimeout(() => { for (const s of live) try { s.stop(); } catch {} room.disconnect(); }, 700); } };
}

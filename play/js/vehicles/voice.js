const RATE = 24000, CYCLES = 16;

function random(seed) { return () => { seed = seed * 1664525 + 1013904223 >>> 0; return seed / 4294967296; }; }

function ring(x, hz, q, gain, out, turns = 2) {
  const w = 2 * Math.PI * Math.min(hz, RATE * 0.45) / RATE, a = Math.sin(w) / (2 * q), n = 1 / (1 + a), b = a * n, c1 = -2 * Math.cos(w) * n, c2 = (1 - a) * n;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let turn = 1; turn <= turns; turn++) for (let i = 0; i < x.length; i++) {
    const y = b * (x[i] - x2) - c1 * y1 - c2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y;
    if (turn === turns) out[i] += y * gain * q;
  }
}

const HALL = { hits: [1, 1, 1, 1], late: [0, 0, 0, 0], pipes: [[110, 2, 1], [240, 2, 1], [520, 2, 0.6]], long: 0.003, rough: 0.2, drive: 0.6, speeds: [900, 1700, 3000, 4800, 7000], slow: 1, tone: 700, open: 2600, level: 0.5, pops: 0, whine: 0, knock: 0 };

export function voiceLoop(v, rpm) {
  const count = v.hits.length, n = Math.round(CYCLES * 120 / rpm * RATE), x = new Float32Array(n), y = new Float32Array(n), rnd = random(rpm + count * 97);
  const step = n / (CYCLES * count), rough = v.rough * Math.min(1, 1600 / rpm) + 0.03, long = RATE * v.long + step * 0.12;
  for (let p = 0; p < CYCLES * count; p++) {
    const k = p % count, hit = v.hits[k] * (1 + (rnd() - 0.5) * 2 * rough), at = Math.round((p + v.late[k] + (rnd() - 0.5) * rough * 0.1) * step);
    for (let i = 0; i < long * 5; i++) x[(at + i + n) % n] += hit * Math.exp(-i / long) * Math.min(1, i / (RATE * 0.0005)) * (1 + (rnd() - 0.5) * 0.5);
    if (v.knock) for (let i = 0; i < RATE * 0.004; i++) x[(at + i + n) % n] += (rnd() - 0.5) * v.knock * Math.exp(-i / (RATE * 0.0011));
  }
  let mean = 0; for (const s of x) mean += s / n;
  for (let i = 0; i < n; i++) x[i] -= mean;
  for (const [hz, q, gain] of v.pipes) ring(x, hz, q, gain, y);
  let power = 0; for (const s of y) power += s * s / n;
  const drive = v.drive / Math.sqrt(power); let sum = 0;
  for (let i = 0; i < n; i++) { y[i] = Math.tanh(y[i] * drive + 0.2); sum += y[i]; }
  for (let i = 0; i < n; i++) y[i] = (y[i] - sum / n) * 0.6;
  return y;
}

function bang(v, seed) {
  const rnd = random(seed), n = Math.round(RATE * 0.17), x = new Float32Array(n), y = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = (rnd() * 2 - 1) * Math.exp(-i / (RATE * (0.005 + (seed % 3) * 0.003)));
  for (const [hz, q, gain] of v.pipes) ring(x, hz * (1 + seed % 4 * 0.12), q, gain, y, 1);
  let top = 0; for (const s of y) top = Math.max(top, Math.abs(s));
  for (let i = 0; i < n; i++) y[i] = Math.tanh(y[i] / top * 2) * Math.min(1, (n - i) / 400);
  return y;
}

export const voice = spec => {
  const v = { ...HALL, ...spec };
  return (ctx, out) => {
    const buffer = d => { const b = ctx.createBuffer(1, d.length, RATE); b.getChannelData(0).set(d); return b; };
    const tone = ctx.createBiquadFilter(), level = ctx.createGain(), start = ctx.currentTime + 0.03;
    tone.type = 'lowpass'; tone.frequency.value = 500; tone.Q.value = 0.6; level.gain.value = 0; tone.connect(level); level.connect(out);
    const loops = v.speeds.map(rpm => {
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = buffer(voiceLoop(v, rpm)); src.loop = true; gain.gain.value = 0; src.connect(gain); gain.connect(tone); src.start(start);
      return { rpm, src, gain };
    });
    const bangs = v.pops ? [1, 2, 3, 4, 5].map(n => buffer(bang(v, n))) : [];
    let hum = null, humGain = null;
    if (v.whine) { hum = ctx.createOscillator(); humGain = ctx.createGain(); hum.type = v.whineShape || 'sine'; humGain.gain.value = 0; hum.connect(humGain); humGain.connect(out); hum.start(start); }
    let gas = 0, hot = 0, last = ctx.currentTime, shifting = false;
    const pop = (loud, when) => {
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = bangs[Math.random() * bangs.length | 0]; src.playbackRate.value = 0.8 + Math.random() * 0.4; g.gain.value = loud * v.pops; src.connect(g); g.connect(out); src.start(when);
    };
    return {
      update(rpm, throttle, revs, shift) {
        const now = ctx.currentTime, dt = Math.min(0.1, Math.max(0, now - last)); last = now;
        gas += (throttle - gas) * Math.min(1, dt * 12);
        const r = v.speeds[0] * 0.9 + Math.max(0, rpm - v.speeds[0]) * v.slow, S = v.speeds;
        let k = 0; while (k < S.length - 2 && r > S[k + 1]) k++;
        const mix = Math.min(1, Math.max(0, Math.log(r / S[k]) / Math.log(S[k + 1] / S[k])));
        loops.forEach((l, i) => {
          l.src.playbackRate.setTargetAtTime(r / l.rpm, now, 0.025);
          l.gain.gain.setTargetAtTime(i === k ? 1 - mix : i === k + 1 ? mix : 0, now, 0.025);
        });
        tone.frequency.setTargetAtTime(v.tone + gas * v.open * 0.6 + revs * revs * v.open, now, 0.05);
        level.gain.setTargetAtTime(v.level * (0.62 + gas * 0.42 + revs * 0.2) * (shift ? 0.55 : 1), now, 0.04);
        if (hum) { hum.frequency.setTargetAtTime(v.whineBase + revs * v.whine, now, 0.04); humGain.gain.setTargetAtTime(v.whineLevel * (0.25 + revs * 0.5 + gas * 0.5), now, 0.06); }
        if (bangs.length) {
          if (throttle > 0.5 && revs > 0.4) hot = 1;
          else if (throttle < 0.08) { if (revs > 0.25 && hot > 0.05 && Math.random() < dt * 15 * hot) pop((0.1 + Math.random() * 0.22) * (0.5 + revs * 0.6), now); hot = Math.max(0, hot - dt * 0.8); }
          if (shift && !shifting && gas > 0.6 && revs > 0.5) pop(0.26, now + 0.03);
        }
        shifting = shift;
      },
      quiet() { level.gain.setTargetAtTime(0, ctx.currentTime, 0.05); humGain?.gain.setTargetAtTime(0, ctx.currentTime, 0.05); hot = 0; },
      stop() { this.quiet(); for (const l of loops) l.src.stop(ctx.currentTime + 0.3); hum?.stop(ctx.currentTime + 0.3); setTimeout(() => level.disconnect(), 500); },
    };
  };
};

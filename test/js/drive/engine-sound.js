// A deep, uneven V8-style exhaust note for the car, made here: no recordings.
// Eight pulses a cycle, split unevenly between two exhaust pipes, give the gurgle; the pipes' own resonances give the depth,
// and a little overdrive puts growl where a phone's small speaker can still play it.
// Each loop holds the same number of engine cycles and starts at the same moment, so neighbours stay in step as they cross-fade.
const RATE = 24000, CYCLES = 24, SPEEDS = [750, 1300, 2200, 3600, 5200, 7000];
const BANK = [0, 1, 0, 0, 1, 0, 1, 1];          // which pipe each of the eight pulses leaves by
const PIPES = [[62, 2.2, 1.15], [122, 2.6, 1.3], [215, 3, 1.25], [400, 2.4, 1], [850, 1.6, .55]];   // Hz, sharpness, strength

function random(seed) { return () => { seed = seed * 1664525 + 1013904223 >>> 0; return seed / 4294967296; }; }

// A ringing pipe: a band-pass run over the signal. Twice round, so the end of the loop rings on into its start.
function ring(x, hz, q, gain, out, turns = 2) {
  const w = 2 * Math.PI * hz / RATE, a = Math.sin(w) / (2 * q), n = 1 / (1 + a), b = a * n, c1 = -2 * Math.cos(w) * n, c2 = (1 - a) * n;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let turn = 1; turn <= turns; turn++) for (let i = 0; i < x.length; i++) {
    const y = b * (x[i] - x2) - c1 * y1 - c2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y;
    if (turn === turns) out[i] += y * gain * q;
  }
}

export function engineLoop(rpm) {
  const n = Math.round(CYCLES * 120 / rpm * RATE), x = new Float32Array(n), y = new Float32Array(n), rnd = random(rpm);
  const step = n / (CYCLES * 8), rough = .42 * Math.min(1, 1500 / rpm) + .05;   // it idles lumpy and smooths out as it revs
  for (let p = 0; p < CYCLES * 8; p++) {
    const bank = BANK[p % 8], hit = (bank ? .62 : 1) * (1 + (rnd() - .5) * 2 * rough);
    const at = Math.round((p + (bank ? .16 : 0) + (rnd() - .5) * rough * .12) * step), long = RATE * .0042 + step * .16;
    for (let i = 0; i < long * 6; i++) {
      const e = Math.exp(-i / long) * Math.min(1, i / (RATE * .0006));
      x[(at + i + n) % n] += hit * e * (1 + (rnd() - .5) * .5);
    }
  }
  let mean = 0; for (const v of x) mean += v / n;
  for (let i = 0; i < n; i++) x[i] -= mean;
  for (const [hz, q, gain] of PIPES) ring(x, hz, q, gain, y);
  let power = 0; for (const v of y) power += v * v / n;
  const drive = .62 / Math.sqrt(power); let sum = 0;
  for (let i = 0; i < n; i++) { y[i] = Math.tanh(y[i] * drive + .25); sum += y[i]; }
  for (let i = 0; i < n; i++) y[i] = (y[i] - sum / n) * .6;
  return y;
}

// One pop of unburnt fuel in the pipe, heard when the throttle closes at speed.
export function pop(seed) {
  const rnd = random(seed), n = Math.round(RATE * .16), x = new Float32Array(n), y = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = (rnd() * 2 - 1) * Math.exp(-i / (RATE * (.005 + (seed % 3) * .003)));
  ring(x, 85 + seed % 4 * 14, 2.4, 2.2, y, 1); ring(x, 260, 1.6, 1.2, y, 1); ring(x, 900, 1, .5, y, 1);
  let top = 0; for (const v of y) top = Math.max(top, Math.abs(v));
  for (let i = 0; i < n; i++) y[i] = Math.tanh(y[i] / top * 2) * Math.min(1, (n - i) / 400);
  return y;
}

export function createEngineSound(ctx, out, chance = Math.random) {
  const buffer = data => { const b = ctx.createBuffer(1, data.length, RATE); b.getChannelData(0).set(data); return b; };
  const tone = ctx.createBiquadFilter(), bite = ctx.createBiquadFilter(), level = ctx.createGain(), start = ctx.currentTime + .03;
  tone.type = 'lowpass'; tone.frequency.value = 500; tone.Q.value = .5; level.gain.value = 0;
  bite.type = 'highshelf'; bite.frequency.value = 650; bite.gain.value = 3;   // a little edge on the gurgle
  tone.connect(bite); bite.connect(level); level.connect(out);
  const loops = SPEEDS.map(rpm => {
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer(engineLoop(rpm)); src.loop = true; gain.gain.value = 0;
    src.connect(gain); gain.connect(tone); src.start(start);
    return { rpm, src, gain };
  });
  const pops = [1, 2, 3, 4, 5, 6].map(n => buffer(pop(n)));
  let gas = 0, hot = 0, last = ctx.currentTime, shifting = false;
  function bang(loud, when) {
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = pops[Math.floor(chance() * pops.length)]; src.playbackRate.value = .8 + chance() * .45; g.gain.value = loud;
    src.connect(g); g.connect(out); src.start(when);
  }
  return {
    // Once a frame. throttle 0..1, revs: rpm as a share of the red line, shift: the gearbox is between gears.
    update(rpm, throttle, revs, shift) {
      const now = ctx.currentTime, dt = Math.min(.1, Math.max(0, now - last)); last = now;
      gas += (throttle - gas) * Math.min(1, dt * 12);
      rpm = 700 + Math.max(0, rpm - 950) * .7;   // sounds like a big, lazy engine: the note climbs more slowly than the needle
      let k = 0; while (k < SPEEDS.length - 2 && rpm > SPEEDS[k + 1]) k++;
      const mix = Math.min(1, Math.max(0, Math.log(rpm / SPEEDS[k]) / Math.log(SPEEDS[k + 1] / SPEEDS[k])));
      loops.forEach((l, i) => {
        l.src.playbackRate.setTargetAtTime(rpm / l.rpm, now, .025);
        l.gain.gain.setTargetAtTime(i === k ? 1 - mix : i === k + 1 ? mix : 0, now, .025);   // in step, so the shares add up to one
      });
      const top = Math.max(0, (revs - .5) * 2) ** 1.5;   // the upper half of the rev counter: sharper, and a little louder
      tone.frequency.setTargetAtTime(750 + gas * 1500 + revs * 1000 + top * 1600, now, .05);
      bite.gain.setTargetAtTime(3 + top * 4, now, .05);
      level.gain.setTargetAtTime((.42 + gas * .36 + revs * .1 + top * .12) * (shift ? .55 : 1), now, .04);
      // Crackle as the throttle closes, dying away within a second or so, and one bark on a hard upshift.
      if (throttle > .5 && revs > .4) hot = 1;
      else if (throttle < .08) {
        if (revs > .28 && hot > .05 && chance() < dt * 16 * hot) bang((.1 + chance() * .22) * (.5 + revs * .6), now);
        hot = Math.max(0, hot - dt * .8);
      }
      if (shift && !shifting && gas > .6 && revs > .5) bang(.26, now + .03);
      shifting = shift;
    },
    quiet() { level.gain.setTargetAtTime(0, ctx.currentTime, .05); hot = 0; },
  };
}

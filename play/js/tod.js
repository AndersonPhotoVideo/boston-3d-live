// Time of day: golden hour (today's look, the default), Day, Sunset and Night.
// A mode is a full set of numbers. Switching eases the live set toward the new one for about a second, so the
// city is never reloaded: the sky, the sun or moon, the exposure, the lamps and the lit windows all just move.
// Golden hour holds exactly the constants the shaders used to hard-code, so ?tod absent renders as it always did.
import * as T from 'three';
import { SURF_U } from './surfaces.js';
import { floods, emit, tod as shared } from './night.js';

const lin = hex => new T.Color(hex).toArray();
const V = (r, g, b) => [r, g, b];

const GOLDEN = {
  angle: 21, exposure: 100, wet: 42, hx: -.942, hz: .336,
  sunLo: lin(0xffd7ab), sunHi: lin(0xfff6e8), sunI0: 4.25, sunIk: .017,
  fillSky: lin(0xc4ddff), fillGround: lin(0xa8a6ad), fillI0: 1.92, fillIk: .012,
  skyZenith: V(.075, .235, .61), skyHorizon: V(.53, .77, 1.16), skyHaze: V(1.52, 1.13, .86), skyGround: V(.115, .145, .184),
  skyTint: V(1, 1, 1), skyBand: V(0, 0, 0), cloudTint: V(1.65, 1.47, 1.32), cloudAmt: .38, discTint: V(26, 19, 10),
  starAmt: 0, glintTint: V(1, 1, 1), waterLit: V(1.02, .93, .82),
  night: 0, dusk: 0, lampGain: 1, lampFlat: 0, shopGain: 1, skyGlow: 0, flood: 0, car: 0,
  haze: 0, hazeCol: V(.6, .7, .85), hazeSlow: 1, sat: .935, glowAt: 2.35, glowGain: .023, wide: 0, wideAt: 1,
  folk: 1, cars: 1, late: 0, soft: 0, image: 0, adapt: 0, pond: 0,
};

export const EYE = { gain: 1 };

const MODES = {
  golden: GOLDEN,
  // High sun, neutral white light, deep blue sky, crisp shadows.
  day: {
    ...GOLDEN, angle: 52, exposure: 88, wet: 16,
    sunLo: lin(0xfff1df), sunHi: lin(0xffffff), sunI0: 3.35, sunIk: .017,
    fillSky: lin(0xc9deff), fillGround: lin(0xb7b3ab), fillI0: 1.75, fillIk: .012,
    skyZenith: V(.04, .17, .62), skyHorizon: V(.40, .64, 1.02), skyHaze: V(.95, .93, .88), skyTint: V(.55, .56, .58),
    cloudTint: V(1.72, 1.7, 1.66), cloudAmt: .5, discTint: V(34, 31, 26), waterLit: V(1.35, 1.38, 1.4),
    haze: .00005, hazeCol: V(.58, .72, .95), sat: .96,
  },
  // Very low warm sun, orange to pink sky, long shadows, warm glints, a little haze. The first lamps and windows come on.
  sunset: {
    ...GOLDEN, angle: 6.5, exposure: 118, wet: 56,
    sunLo: lin(0xff6f2e), sunHi: lin(0xffb072), sunI0: 3.15, sunIk: .03,
    fillSky: lin(0x9ea4e0), fillGround: lin(0x7c5b58), fillI0: 1.18, fillIk: .012,
    skyZenith: V(.03, .07, .27), skyHorizon: V(.62, .30, .36), skyHaze: V(3.1, 1.0, .26), skyGround: V(.085, .07, .085),
    skyTint: V(1.05, .7, .4), skyBand: V(.5, .16, .09), cloudTint: V(2.1, .82, .5), cloudAmt: .62, discTint: V(70, 28, 9),
    glintTint: V(1.7, .8, .32), waterLit: V(.4, .33, .38),
    night: .3, dusk: 1, lampGain: 1.8, lampFlat: .02, skyGlow: .06, shopGain: 1, flood: .35, car: .5,
    haze: .00042, hazeCol: V(.72, .38, .33), hazeSlow: .35, sat: .96,
  },
  // Dark blue sky, a cool low moon, stars, lit streets and windows.
  night: {
    ...GOLDEN, angle: 34, exposure: 150, wet: 62, hx: .62, hz: .78,
    sunLo: lin(0xa6b6e8), sunHi: lin(0xc4d0ff), sunI0: 1.15, sunIk: .01,
    fillSky: lin(0x4c64a8), fillGround: lin(0x1a1c2c), fillI0: 1.2, fillIk: .008,
    skyZenith: V(.0018, .005, .026), skyHorizon: V(.014, .026, .075), skyHaze: V(.05, .075, .17), skyGround: V(.006, .008, .015),
    skyTint: V(.035, .05, .095), skyBand: V(.075, .036, .026), cloudTint: V(.03, .04, .075), cloudAmt: .3, discTint: V(2.6, 2.9, 3.6),
    starAmt: 1, glintTint: V(.14, .2, .36), waterLit: V(.1, .2, .34),
    night: 1, dusk: 0, lampGain: 3.4, lampFlat: .32, skyGlow: .6, shopGain: 1, flood: 1, car: 1,
    haze: .0008, hazeCol: V(.012, .018, .04), hazeSlow: .12, sat: .88, glowAt: 1.1, glowGain: .035, wide: .16, wideAt: .85,
  },
};
MODES.low = {
  ...GOLDEN, angle: 14, exposure: 122, wet: 34, hx: -.9994, hz: -.0349,
  sunLo: lin(0xffb673), sunHi: lin(0xffe0b4), sunI0: 7, sunIk: 0,
  fillSky: lin(0xa9c4f2), fillGround: lin(0x8c8288), fillI0: .25, fillIk: 0,
  skyZenith: V(.055, .16, .47), skyHorizon: V(.52, .62, .88), skyHaze: V(2.5, 1.35, .68), skyGround: V(.1, .11, .14),
  skyTint: V(1.15, .95, .78), skyBand: V(.16, .08, .05), cloudTint: V(1.95, 1.25, .92), cloudAmt: .46, discTint: V(60, 34, 15),
  glintTint: V(1.35, .95, .6), waterLit: V(.8, .68, .6), haze: .00022, hazeCol: V(.86, .64, .5), hazeSlow: .5, sat: .96,
  soft: .0085, image: 1, adapt: .4, pond: 1,
};
const WEST = 160.37, MOON = 51.52, unlit = { sunI0: 0, sunIk: 0, fillIk: 0, discTint: V(0, 0, 0), skyTint: V(0, 0, 0), skyBand: V(0, 0, 0), glintTint: V(0, 0, 0) };
const DUSK = {
  ...MODES.night, ...unlit, angle: 1, exposure: 138, wet: 60, fillSky: lin(0x6673ae), fillGround: lin(0x34303f), fillI0: 1.42,
  skyZenith: V(.008, .018, .085), skyHorizon: V(.1, .085, .17), skyHaze: V(.1, .085, .17), skyGround: V(.025, .025, .038), cloudTint: V(.17, .11, .17), cloudAmt: .45, starAmt: .25,
  waterLit: V(.16, .2, .3), night: .8, dusk: .4, lampGain: 2.9, lampFlat: .22, skyGlow: .42, flood: .85, car: 1, haze: .0006, hazeCol: V(.1, .08, .12), hazeSlow: .2, sat: .91, glowAt: 1.5, glowGain: .031, wide: .11, wideAt: .9,
};
const DAWN = {
  ...DUSK, skyHorizon: V(.13, .11, .19), skyHaze: V(.13, .11, .19), skyZenith: V(.01, .026, .1), cloudTint: V(.2, .14, .2), fillSky: lin(0x7181b8), starAmt: .15,
};
const SUNRISE = {
  ...MODES.sunset, exposure: 112, sunLo: lin(0xff8a55), sunHi: lin(0xffc79c), skyHorizon: V(.56, .38, .5), skyHaze: V(2.5, 1.15, .62), skyBand: V(.36, .15, .13), cloudTint: V(1.9, .98, .82), cloudAmt: .5, wet: 50, haze: .0006, night: .22, waterLit: V(.5, .43, .47),
};
const MORNING = {
  ...GOLDEN, exposure: 97, wet: 34, sunLo: lin(0xffe2c2), sunHi: lin(0xfff9ee), sunI0: 3.95, skyHaze: V(1.3, 1.1, .95), cloudTint: V(1.66, 1.55, 1.46), waterLit: V(1.15, 1.08, 1), haze: .00012, hazeCol: V(.62, .72, .88),
};
const ROUND = 28, LINE = [
  [0, 16, 'golden', GOLDEN, WEST], [1.5, 16.6, 'golden', GOLDEN, WEST],
  [5, 18.7, 'sunset', MODES.sunset, WEST], [6.4, 19.2, 'sunset', { ...MODES.sunset, angle: 4.2 }, WEST],
  [8, 19.9, 'night', DUSK, WEST], [8, 19.9, 'night', { ...DUSK, angle: 34 }, MOON],
  [9.4, 21, 'night', MODES.night, MOON], [15.6, 28.4, 'night', MODES.night, MOON],
  [16.8, 29.4, 'night', { ...DAWN, angle: 34 }, MOON], [16.8, 29.4, 'night', DAWN, 32],
  [18.4, 30.5, 'sunset', SUNRISE, 36], [20, 32, 'golden', MORNING, 52],
  [22, 34.5, 'day', { ...MODES.day, angle: 46 }, 80], [25, 37.4, 'day', MODES.day, 116], [28, 40, 'golden', GOLDEN, WEST],
], START = { golden: 0, sunset: 5, night: 9.4, day: 23.5 };
const smooth = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const FIXED = { golden: 16.3, low: 17.9, day: 12.5, sunset: 18.8, night: 21 }, PULSE = {
  folk: [[0, .4], [1, .24], [2.5, .1], [4.5, .08], [6, .24], [7.5, .62], [8.5, .84], [10, .78], [12.5, .92], [14.5, .84], [16, 1], [20, 1], [21, .86], [22.5, .6], [24, .4]],
  cars: [[0, .44], [1.5, .28], [3, .18], [4.5, .2], [6, .5], [7.5, .96], [9, .96], [10.5, .8], [14, .84], [16, 1], [19, 1], [21, .8], [22.5, .6], [24, .44]],
  late: [[0, .9], [2, 1], [5.5, 1], [7, .55], [8.5, .1], [9, 0], [19, 0], [20, .14], [21, .42], [22, .68], [23, .84], [24, .9]],
};
function pulse(hour, out) {
  for (const key in PULSE) {
    const line = PULSE[key]; let i = 0;
    while (i < line.length - 2 && hour >= line[i + 1][0]) i++;
    const a = line[i], b = line[i + 1]; out[key] = mix(a[1], b[1], (hour - a[0]) / (b[0] - a[0]));
  }
  return out;
}
for (const name in FIXED) pulse(FIXED[name], MODES[name]);
const spanAt = at => { let i = 0; while (i < LINE.length - 2 && at >= LINE[i + 1][0]) i++; return i; };
function sample(at, out) {
  const i = spanAt(at), a = LINE[i], b = LINE[i + 1], t = b[0] > a[0] ? (at - a[0]) / (b[0] - a[0]) : 0, k = smooth(t);
  for (const key of KEYS) {
    if (Array.isArray(out[key])) for (let n = 0; n < out[key].length; n++) out[key][n] = mix(a[3][key][n], b[3][key][n], k);
    else out[key] = mix(a[3][key], b[3][key], key === 'angle' ? t : k);
  }
  const way = mix(a[4], b[4], t) * Math.PI / 180;
  out.hx = Math.cos(way); out.hz = Math.sin(way);
  pulse(mix(a[1], b[1], t) % 24, out);
  return LINE[t < .5 ? i : i + 1][2];
}
const KEYS = Object.keys(GOLDEN), KEY = -3.5;
function sunAt(at) {
  const i = spanAt(at), a = LINE[i], b = LINE[i + 1], t = b[0] > a[0] ? (at - a[0]) / (b[0] - a[0]) : 0, way = mix(a[4], b[4], t) * Math.PI / 180;
  return [Math.cos(way), mix(a[3].angle, b[3].angle, t), Math.sin(way)];
}
const clone = p => Object.fromEntries(KEYS.map(k => [k, Array.isArray(p[k]) ? p[k].slice() : p[k]]));
const dist = (a, b) => {
  let d = 0;
  for (const k of KEYS) Array.isArray(a[k]) ? a[k].forEach((v, i) => d = Math.max(d, Math.abs(v - b[k][i]) / Math.max(1, Math.abs(b[k][i])))) : d = Math.max(d, Math.abs(a[k] - b[k]) / Math.max(1, Math.abs(b[k])));
  return d;
};

export function createTimeOfDay({ light, post, renderer, mobile }) {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const cur = clone(GOLDEN), want = clone(GOLDEN);
  let bright = 1, lens = 1;
  try { bright = Math.min(2, Math.max(.5, +localStorage.getItem('boston.exposure') || 1)); } catch {}
  EYE.gain = bright;
  let mode = 'golden', moving = false, running = false, held = false, at = 0, rate = 1, due = 0, home = 'golden';
  const names = ['day', 'low', 'sunset', 'night'];

  const expose = () => { renderer.toneMappingExposure = cur.exposure / 100 * EYE.gain * lens; };
  function apply() {
    light.look(cur);
    expose();
    SURF_U.uNight.value = cur.night; SURF_U.uLampGain.value = cur.lampGain; SURF_U.uLampFlat.value = cur.lampFlat; SURF_U.uShopGain.value = cur.shopGain; SURF_U.uSkyGlow.value = cur.skyGlow; SURF_U.uLate.value = cur.late;
    const u = post.uniforms;
    if (u) {
      u.uHaze.value = cur.haze; u.uHazeSlow.value = cur.hazeSlow; u.uHazeCol.value.fromArray(cur.hazeCol); u.uSat.value = cur.sat;
      u.uGlowAt.value = cur.glowAt; u.uGlowGain.value = cur.glowGain; u.uWide.value = cur.wide; u.uWideAt.value = cur.wideAt;
    }
    light.setFloods(floods, cur.flood);
    for (const id of ['angle', 'exposure', 'wet']) {
      const el = $(id);
      if (el) { el.value = cur[id]; $(id + 'Val').value = el.value + (id === 'angle' ? '°' : '%'); }
    }
    emit(cur);
  }
  function sync() {
    for (const n of names) $('tod' + n[0].toUpperCase() + n.slice(1))?.setAttribute('aria-pressed', mode === n);
  }
  // instant: no easing (first frame, deep links, tests).
  function set(name, instant = false, save = true) {
    if (!MODES[name]) name = 'golden';
    mode = name;
    if (!(name in START)) running = false;
    if (running) { at = START[name]; mode = sample(at, want); } else Object.assign(want, clone(MODES[name]));
    if (instant) Object.assign(cur, clone(want));
    moving = true;
    sync();
    if (save) {
      const url = new URL(location.href);
      if (name === 'golden') url.searchParams.delete('tod'); else url.searchParams.set('tod', name);
      history.replaceState(null, '', url);
    }
    if (instant) { apply(); moving = false; }
  }
  // Ease toward the wanted set. Exponential, so a switch part-way through just turns around.
  function open(dt, indoors) {
    const eye = post.eye, adapt = indoors ? 0 : cur.adapt; eye?.watch(adapt > .01);
    const seen = eye?.seen, to = adapt > .01 && Number.isFinite(seen) ? 2 ** Math.min(.55, Math.max(-.5, adapt * (KEY - seen))) : 1;
    if (EYE.gain === bright && lens === to) return;
    EYE.gain = Math.abs(bright - EYE.gain) < .002 ? bright : EYE.gain + (bright - EYE.gain) * (1 - Math.exp(-dt * 6));
    lens = to === 1 && Math.abs(lens - 1) < .002 ? 1 : lens * (to / lens) ** (1 - Math.exp(-dt * (to < lens ? 1.8 : 1.1)));
    expose();
  }
  function update(dt, indoors = false) {
    open(dt, indoors);
    if (running && !held) {
      at = (at + dt * rate / 60) % ROUND;
      if (!moving && !indoors && (due -= dt) <= 0) { due = mobile ? .2 : .1; const was = mode; mode = sample(at, cur); if (was !== mode) sync(); apply(); }
      else if (!moving && !indoors && !mobile) light.sweep(...sunAt(at));
      else if (moving) mode = sample(at, want);
    }
    if (!moving) return;
    const k = 1 - Math.exp(-dt * 2.6);
    for (const key of KEYS) {
      if (Array.isArray(cur[key])) for (let i = 0; i < cur[key].length; i++) cur[key][i] += (want[key][i] - cur[key][i]) * k;
      else cur[key] += (want[key] - cur[key]) * k;
    }
    if (dist(cur, want) < 2e-3) { Object.assign(cur, clone(want)); moving = false; }
    apply();
  }
  // The sliders still work in every mode. Dragging one takes that value over from the mode.
  for (const id of ['angle', 'exposure', 'wet']) {
    $(id).oninput = () => { cur[id] = want[id] = +$(id).value; apply(); };
  }
  for (const n of names) {
    const b = $('tod' + n[0].toUpperCase() + n.slice(1));
    if (b) b.onclick = () => set(mode === n ? 'golden' : n);
  }
  $('golden').onclick = () => set('golden');
  shared.refloods = () => light.setFloods(floods, cur.flood);
  const start = params.get('tod');
  set(MODES[start] ? start : 'golden', true, false);
  function run(on, from) {
    running = on;
    if (on && Number.isFinite(from)) { at = ((from % ROUND) + ROUND) % ROUND; mode = sample(at, want); Object.assign(cur, clone(want)); moving = false; sync(); apply(); }
  }
  function rest(name = home, instant = false) { home = name; if (!running) set(home, instant, false); }
  return {
    set, update, apply() { if (running && !moving) mode = sample(at, cur); apply(); }, cur, MODES, run, rest, ROUND,
    adjust: open, get bright() { return bright; }, brighten(v) { bright = Math.min(2, Math.max(.5, v)); try { localStorage.setItem('boston.exposure', bright); } catch {} },
    get easing() { return moving; }, get imaged() { return cur.image > .5 || MODES[mode].image > .5; },
    hold(on) { held = on; }, pace(n) { rate = n; },
    get running() { return running; }, get at() { return at; },
    get hour() { const i = spanAt(at), a = LINE[i], b = LINE[i + 1]; return (running ? mix(a[1], b[1], b[0] > a[0] ? (at - a[0]) / (b[0] - a[0]) : 0) : FIXED[mode]) % 24; },
    get mode() { return mode; },
    get night() { return cur.night; },
  };
}

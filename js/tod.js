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
  starAmt: 0, glintTint: V(1, 1, 1), waterDark: 1, mirrorGain: .54,
  night: 0, dusk: 0, lampGain: 1, lampFlat: 0, shopGain: 1, skyGlow: 0, flood: 0, car: 0,
  haze: 0, hazeCol: V(.6, .7, .85), hazeSlow: 1, sat: .935, glowAt: 2.35, glowGain: .023, wide: 0, wideAt: 1,
};

const MODES = {
  golden: GOLDEN,
  // High sun, neutral white light, deep blue sky, crisp shadows.
  day: {
    ...GOLDEN, angle: 52, exposure: 88, wet: 16,
    sunLo: lin(0xfff1df), sunHi: lin(0xffffff), sunI0: 3.35, sunIk: .017,
    fillSky: lin(0xc9deff), fillGround: lin(0xb7b3ab), fillI0: 1.75, fillIk: .012,
    skyZenith: V(.04, .17, .62), skyHorizon: V(.40, .64, 1.02), skyHaze: V(.95, .93, .88), skyTint: V(.55, .56, .58),
    cloudTint: V(1.72, 1.7, 1.66), cloudAmt: .5, discTint: V(34, 31, 26), waterDark: 1.05,
    haze: .00005, hazeCol: V(.58, .72, .95), sat: .96,
  },
  // Very low warm sun, orange to pink sky, long shadows, warm glints, a little haze. The first lamps and windows come on.
  sunset: {
    ...GOLDEN, angle: 6.5, exposure: 118, wet: 56,
    sunLo: lin(0xff6f2e), sunHi: lin(0xffb072), sunI0: 3.15, sunIk: .03,
    fillSky: lin(0x9ea4e0), fillGround: lin(0x7c5b58), fillI0: 1.18, fillIk: .012,
    skyZenith: V(.03, .07, .27), skyHorizon: V(.62, .30, .36), skyHaze: V(3.1, 1.0, .26), skyGround: V(.085, .07, .085),
    skyTint: V(1.05, .7, .4), skyBand: V(.5, .16, .09), cloudTint: V(2.1, .82, .5), cloudAmt: .62, discTint: V(70, 28, 9),
    glintTint: V(1.7, .8, .32), waterDark: .85, mirrorGain: .6,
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
    starAmt: 1, glintTint: V(.14, .2, .36), waterDark: .4, mirrorGain: 1.3,
    night: 1, dusk: 0, lampGain: 3.4, lampFlat: .32, skyGlow: .6, shopGain: 1, flood: 1, car: 1,
    haze: .0008, hazeCol: V(.012, .018, .04), hazeSlow: .12, sat: .88, glowAt: 1.1, glowGain: .035, wide: .16, wideAt: .85,
  },
};
const KEYS = Object.keys(GOLDEN);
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
  let mode = 'golden', moving = false;
  const names = ['day', 'sunset', 'night'];

  function apply() {
    light.look(cur);
    renderer.toneMappingExposure = cur.exposure / 100;
    SURF_U.uNight.value = cur.night; SURF_U.uLampGain.value = cur.lampGain; SURF_U.uLampFlat.value = cur.lampFlat; SURF_U.uShopGain.value = cur.shopGain; SURF_U.uSkyGlow.value = cur.skyGlow;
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
    Object.assign(want, clone(MODES[name]));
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
  function update(dt) {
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
  return {
    set, update, apply, cur, MODES,
    get mode() { return mode; },
    get night() { return cur.night; },
  };
}

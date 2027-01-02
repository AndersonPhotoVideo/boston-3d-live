const { min, max, exp, sqrt } = Math, clamp = x => min(1, max(0, x));
export const ROAD = 0, DIRT = 1, GRASS = 2;

export const bite = (slide, speed) => clamp((slide / max(speed, 2.5) - .13) / .16) * clamp((slide - 2.6) / 2.2);
export const createTyre = () => ({ smoke: 0, dark: 0, dust: 0, clods: 0, blades: 0, spray: 0, ground: ROAD });

const ease = (now, want, rise, fall, dt) => { const v = now + (want - now) * (1 - exp(-dt / (want > now ? rise : fall))); return want === 0 && v < .012 ? 0 : v; };

export function feel(tyre, dt, slide, speed, load, ground, wet) {
  const down = clamp(load * 4), press = down * min(1.25, .35 + .65 * sqrt(max(0, load))), road = ground === ROAD ? 1 : 0, dirt = ground === DIRT ? 1 : 0, grass = ground === GRASS ? 1 : 0;
  const soaked = clamp((wet - .68) / .22), grip = clamp((slide / max(speed, 2.5) - .16) / .2) * clamp((slide - 1.6) / 2.4), push = clamp((slide - 2.4) / 19);
  const roll = clamp((speed - 2.5) / 26), dig = clamp((slide - 1.4) / 8);
  tyre.ground = ground;
  tyre.smoke = ease(tyre.smoke, clamp(road * (1 - soaked) * press * grip * (.1 + .95 * push)), .2, .28, dt);
  tyre.dark = ease(tyre.dark, road * clamp((slide - 6) / 16) * clamp(press), .7, 1.1, dt);
  tyre.dust = ease(tyre.dust, down * (dirt * clamp(.5 * roll + .85 * dig) + grass * .24 * clamp((slide - 2) / 8)), .1, .2, dt);
  tyre.clods = ease(tyre.clods, down * dig * (dirt + grass * .45), .06, .08, dt);
  tyre.blades = ease(tyre.blades, down * grass * clamp((slide - 1.6) / 7), .06, .08, dt);
  tyre.spray = ease(tyre.spray, down * road * soaked * clamp(.75 * clamp((speed - 4) / 20) + .7 * clamp((slide - 1.5) / 9)), .08, .12, dt);
  return tyre;
}

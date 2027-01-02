const { min, max, exp, cos } = Math;
export const LEAST = 7, FULL = 20;
const REST = 1.6, SHORT = .06, LONG = .1, BURST = .045, CRUMB = .002, DARK = .18, CALM = .5;

export function createGauge() {
  let at = -99, seen = -99, recent = 0, worn = 0;
  return {
    hit(change, clock) {
      if (!(change > 0)) return 0;
      const before = recent * exp((seen - clock) / .9);
      recent = max(before, change); seen = clock;
      if (change < LEAST || change < before * 1.5 || clock - at < REST) return 0;
      worn *= exp((at - clock) / 12);
      const power = (.35 + .65 * min(1, (change - LEAST) / (FULL - LEAST))) * (1 - .5 * worn);
      worn += (1 - worn) * .3; at = clock;
      return power;
    },
  };
}

export function createStop({ calm = false } = {}) {
  let left = 0, wait = 0, age = CALM, power = 0;
  return {
    still: false, ahead: 0, side: 0,
    start(k, ahead, side) { wait = BURST; left = SHORT + (LONG - SHORT) * k; power = calm ? 0 : k; age = 0; this.ahead = ahead; this.side = side; },
    pass(real) {
      if (age < CALM) age += real;
      this.still = false;
      if (!left) return real;
      const lead = min(wait, real); wait -= lead;
      if (lead === real) return real;
      left -= real - lead;
      if (left > -CRUMB) { this.still = !lead; return lead; }
      const rest = -left; left = 0;
      return lead + rest;
    },
    get left() { return max(0, left); },
    get flash() { return age < DARK ? power * exp(-((age / .055) ** 2)) : 0; },
    get kick() { return age < CALM ? power * exp(-age / .1) * cos(age * 24) : 0; },
  };
}

export function fitHitstop(G) {
  const { camera, renderer } = G, post = G.host.post, calm = G.reduced, gauge = createGauge(), stop = createStop({ calm }), draw = post.render;
  let pitch = 0, roll = 0, push = 0, chase = false;
  post.render = () => {
    const k = stop.flash, sat = post.uniforms.uSat;
    if (k < .004) { draw(); return; }
    const light = renderer.toneMappingExposure, rich = sat.value;
    renderer.toneMappingExposure = light * (1 + .5 * k); sat.value = rich * (1 - .4 * k);
    draw();
    renderer.toneMappingExposure = light; sat.value = rich;
  };
  function sway() {
    const k = stop.kick, p = -.024 * k * stop.ahead, r = .03 * k * stop.side, d = chase ? .42 * k * max(0, k) : 0;
    camera.rotateX(p - pitch); camera.rotateZ(r - roll); camera.translateZ(push - d);
    pitch = p; roll = r; push = d;
  }
  return {
    stop, get still() { return stop.still; },
    hit(change, clock, ahead, side) { const k = gauge.hit(change, clock); if (k) stop.start(k, ahead, side); return k; },
    pass(real) { const dt = stop.pass(real); if (stop.still) { sway(); camera.updateMatrixWorld(); } return dt; },
    view(behind) { pitch = roll = push = 0; chase = behind; if (stop.kick) sway(); },
  };
}

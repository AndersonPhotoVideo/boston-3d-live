const { sin, cos, exp, min, max } = Math;
const SPRING = { look: [15, .30, 1.15], nod: [17, .30, .75], chest: [12, .36, .85], lean: [10, .42, .6], crouch: [9, .6, .34], ox: [8, .5, .22], oz: [8, .5, .26], armL: [11, .3, .3], armR: [11, .3, .3] };
const KEYS = Object.keys(SPRING);

export function createJolt() {
  const at = {}, v = {}; for (const k of KEYS) at[k] = v[k] = 0;
  const j = {
    at, v, on: false,
    hit({ part = 'head', force = 1, hand = 0, along = -1, across = 0, lift = 0 }) {
      const f = min(2.2, force), head = part === 'head' ? 1 : .25, gut = part === 'body' ? 1 : 0, legs = part === 'legs' ? 1 : 0; j.on = true;
      v.look += -hand * 15 * f * head; v.nod += (-along * 9 * (1 - Math.abs(hand) * .45) + lift * 12) * f * head + gut * -7 * f;
      v.chest += -hand * 8 * f * (head + gut * .8); v.lean += (along * 3.6 * head + gut * 7.5 + legs * 3) * f - lift * 4 * f; v.crouch += (gut * 2.6 + legs * 3 + head * .9) * f;
      v.oz += along * 1.5 * f; v.ox += (across * 1.4 - hand * .5) * f; v.armL += (2.4 + hand) * f; v.armR += (2.4 - hand) * f;
    },
    step(dt) {
      if (!j.on) return; let live = 0; const n = max(1, Math.ceil(dt / .008)), h = dt / n;
      for (const k of KEYS) {
        const [w, z, most] = SPRING[k], low = k === 'crouch' ? -.04 : -most;
        for (let i = 0; i < n; i++) { v[k] += (-w * w * at[k] - 2 * z * w * v[k]) * h; at[k] += v[k] * h; if (at[k] > most) { at[k] = most; v[k] *= -.25; } else if (at[k] < low) { at[k] = low; v[k] *= -.25; } }
        live = max(live, Math.abs(at[k]) / most, Math.abs(v[k]) / (w * most));
      }
      if (live < .006) { j.on = false; for (const k of KEYS) at[k] = v[k] = 0; }
    },
    put(a, k) { for (const n of ['look', 'nod', 'chest', 'lean', 'crouch', 'ox', 'oz']) a[n] += at[n] * k; a.armL.y += at.armL * k; a.armR.y += at.armR * k; },
  };
  return j;
}

export const local = (h, dx, dz) => ({ along: sin(h) * dx - cos(h) * dz, across: cos(h) * dx + sin(h) * dz });

export function fling(body, ux, uz, { on = 2.4, up = 1.2, flip = -2.6, roll = 0, yaw = 0 }) {
  const { v, w } = body; v[0] = ux * on; v[1] = up; v[2] = uz * on; w[0] = -uz * flip + ux * roll; w[1] = yaw; w[2] = ux * flip + uz * roll;
  body.was.set(w); body.bobV[0] = -flip * 1.6; body.bobV[1] = roll * 1.6 + yaw * .5; for (let i = 0; i < 4; i++) body.fv[i] = 3 + Math.abs(flip) * (i & 1 ? .9 : .5);
}

export function knockdown({ part, hand = 0, lift = 0, push = 2 }) {
  if (part === 'body') return { on: 1.2 + push * .25, up: .7, flip: 2.4, yaw: -hand * 1.2 };
  if (part === 'legs') return { on: .5, up: 1.5, flip: -5.2, roll: hand * 1.5 };
  return lift ? { on: 1.4, up: 2.5 + lift, flip: -4.2, yaw: -hand * .8 } : { on: 1.1 + push * .38, up: 1.15, flip: -2.9, roll: -hand * 1.1, yaw: -hand * 3.6 };
}

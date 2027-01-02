const { sin, cos, min, max, abs, hypot, atan2, exp, PI } = Math;
const sat = t => t < 0 ? 0 : t > 1 ? 1 : t, ease = t => (t = sat(t), t * t * (3 - 2 * t)), near = a => a - Math.round(a / (PI * 2)) * PI * 2;
const ONCE = { roll: [.05, .16], slide: [.08, .18], vault: [.07, .16], hitf: [.03, .16], hitb: [.03, .16], stagger: [.04, .2], down: [.05, 0], getup: [.05, .22], jab: [.05, .12], cross: [.05, .12], hook: [.06, .14], kick: [.06, .16], block: [.06, .14], throw: [.08, .18], shrug: [.12, .2], drink: [.15, .25], land: [.04, .16], jump: [.05, .1] };
const HURT = new Set(['hitf', 'hitb', 'stagger']);
export const SAME = { punch: 'cross', windup: 'guard', text: 'phone', steer: 'drive', dizzy: 'stagger' };

export function createMoves(head, N, at, up) {
  const C = head.clips, L = N * 4 + 3, make = () => new Float64Array(L), a0 = make(), a1 = make(), a2 = make(), kin = b => { for (let i = b; i >= 0; i = up[i]) if (i === at.Spine) return true; return false; };
  const UPPER = Float64Array.from({ length: N }, (_, i) => i === at.Spine ? .5 : kin(i) ? 1 : 0), ARMS = Float64Array.from({ length: N }, (_, i) => { for (let b = i; b >= 0; b = up[b]) if (b === at.LeftShoulder || b === at.RightShoulder) return 1; return 0; });
  const grab = make(), held = make(), BELT = .14 / .36, strip = !!C.gunidle && !!C.raise;
  function read(o, name, t, loop) {
    const c = C[name], f = (loop ? t / c.secs - Math.floor(t / c.secs) : sat(t / c.secs)) * (c.n - 1), i = min(c.n - 2, Math.floor(f)), u = f - i, a = i * N * 4, b = a + N * 4;
    for (let k = 0; k < N * 4; k += 4) { const s = c.q[a + k] * c.q[b + k] + c.q[a + k + 1] * c.q[b + k + 1] + c.q[a + k + 2] * c.q[b + k + 2] + c.q[a + k + 3] * c.q[b + k + 3] < 0 ? -1 : 1; let l = 0; for (let e = k; e < k + 4; e++) { o[e] = c.q[a + e] * (1 - u) + c.q[b + e] * u * s; l += o[e] * o[e]; } l = 1 / Math.sqrt(l || 1); for (let e = k; e < k + 4; e++) o[e] *= l; }
    for (let e = 0; e < 3; e++) o[N * 4 + e] = c.p[i * 3 + e] * (1 - u) + c.p[i * 3 + 3 + e] * u; return o;
  }
  function mix(o, b, w, mask) {
    if (w <= 0) return o;
    for (let i = 0; i < N; i++) { const m = w * (mask ? mask[i] : 1); if (m <= 0) continue; const k = i * 4, s = o[k] * b[k] + o[k + 1] * b[k + 1] + o[k + 2] * b[k + 2] + o[k + 3] * b[k + 3] < 0 ? -m : m; let l = 0; for (let e = k; e < k + 4; e++) { o[e] = o[e] * (1 - m) + b[e] * s; l += o[e] * o[e]; } l = 1 / Math.sqrt(l || 1); for (let e = k; e < k + 4; e++) o[e] *= l; }
    if (!mask) for (let e = N * 4; e < L; e++) o[e] = o[e] * (1 - w) + b[e] * w; return o;
  }
  const once = n => ONCE[n] || (C[n]?.go ? [.07, .17] : null), pace = n => (C[n].pace || 1) * C[n].secs, has = n => !!C[n];
  function ring(o, list, v, ph) { let sum = 0; for (const [n, w] of list) { if (w < .002 || !has(n)) continue; read(a2, n, ph * C[n].secs, true); sum += w; if (sum === w) o.set(a2); else mix(o, a2, w / sum); } return o; }

  function begin(seed = 0) {
    const S = { t: seed, ph: seed % 1, armed: 0, aim: 0, crouch: 0, name: '', at: 0, w: 0, fade: 1, from: make(), last: make(), fresh: true, curl: [.35, .35, 0], pitch: 0, fw: 0, sd: 0, v: 0, ld: 0, gd: 0, rise: 0, sq: 0, calm: 9, lt: 0, what: '' };
    return { S,
      pose(o, a, dt, ctl) {
        const c = ctl || {}, go = (s, to, r) => S[s] += (to - S[s]) * (1 - exp(-dt * r)); S.t += dt;
        go('armed', c.armed ? 1 : 0, 12); go('aim', c.aim || 0, 16); go('crouch', c.crouch ? 1 : 0, 11); go('sq', c.square && c.armed ? 1 : 0, 12);
        const vx = c.vx ?? sin(a.h) * (a.gv || a.v || 0), vz = c.vz ?? -cos(a.h) * (a.gv || a.v || 0), f = vx * sin(a.h) - vz * cos(a.h), r = vx * cos(a.h) + vz * sin(a.h); go('fw', f, 14); go('sd', r, 14); const v = hypot(S.fw, S.sd); S.v = v;
        const on = ease(v / 1.2), j = ease((v - 1.95) / .6), p = ease((v - 3.3) / 1.4), wk = 1 - j, jg = j * (1 - p), sp = j * p, square = max(S.aim, S.crouch, S.sq), n = abs(S.fw) + abs(S.sd) || 1, F = max(0, S.fw) / n, B = max(0, -S.fw) / n, R = max(0, S.sd) / n, Q = max(0, -S.sd) / n;
        const run = has('jog') ? pace('walk') * wk + pace('jog') * jg + pace('sprint') * sp : pace('walk'), side = has('aimf') ? pace('aimf') * (1 - S.crouch) + pace('crouchf') * S.crouch : run, size = a.size || 1;
        S.ph += v * dt / (max(.3, run * (1 - square) + side * square) * size); S.ph -= Math.floor(S.ph);
        if (strip) {
          S.calm = c.aim > .1 || (c.since ?? 9) < .4 || c.reload > 0 ? 0 : S.calm + dt; const to = c.aim > .1 ? 1 : S.calm < 2.6 && S.rise > .01 ? BELT : 0, rate = to > S.rise ? 3.6 : S.rise > BELT + .001 ? 2.6 : .7; S.rise = to > S.rise ? min(to, S.rise + dt * rate) : max(to, S.rise - dt * rate); if (S.armed < .02) S.rise = 0;
          if (S.armed > .01) { const u = S.rise, near_ = (k, w) => max(0, 1 - abs(u - k) / w); read(held, 'raise', u * C.raise.secs, false); for (const [n, w] of [['gunidle', near_(0, .1)], ['ready', near_(BELT, .1)], ['aim', near_(1, .1)]]) if (w > .002) mix(held, read(a1, n, S.t, true), w); }
        }
        const rest = () => strip ? held : read(a1, 'ready', S.t, true);
        read(o, 'idle', S.t, true); if (S.armed > .01 && has('ready')) mix(o, rest(), S.armed);
        if (on > .002) {
          const gun = S.armed > .5 && has('gunsprint'); ring(a0, has('jog') ? [['walk', wk], ['jog', jg * (gun ? 1 - S.armed : 1)], ['gunsprint', gun ? jg * S.armed + sp : 0], ['sprint', gun ? 0 : sp]] : [['walk', 1]], v, S.ph);
          if (S.armed > .01 && wk > .01 && has('ready')) mix(a0, rest(), S.armed * wk, UPPER);
          if (S.sq > .01 && has('aimf')) { ring(grab, [['aimf', F], ['aimb', B], ['aiml', Q], ['aimr', R]], v, S.ph); mix(grab, rest(), 1, UPPER); mix(a0, grab, S.sq); }
          mix(o, a0, on);
        }
        if (S.crouch > .004 && has('crouch')) { read(a0, 'crouch', S.t, true); if (on > .002) { ring(grab, [['crouchf', F], ['crouchb', B], ['crouchl', Q], ['crouchr', R]], v, S.ph); mix(a0, grab, on); mix(a0, read(a1, 'crouch', S.t, true), 1, UPPER); } if (!c.armed) mix(a0, o, .8, ARMS); mix(o, a0, S.crouch); }
        if (S.aim > .004 && has('aim')) {
          read(a0, S.crouch > .5 ? 'crouchaim' : 'aim', S.t, true); if (on > .002) { ring(grab, S.crouch > .5 ? [['crouchf', F], ['crouchb', B], ['crouchl', Q], ['crouchr', R]] : [['aimf', F], ['aimb', B], ['aiml', Q], ['aimr', R]], v, S.ph); mix(a0, grab, on); }
          if (strip && S.crouch < .5 && S.rise < .999) mix(a0, held, 1, UPPER);
          if ((c.since ?? 9) < C.fire.secs) mix(a0, read(a1, 'fire', c.since, false), 1, UPPER); mix(o, a0, S.aim);
        }
        S.load = c.reload > 0 ? 1 : 0; go('ld', S.load, 14); if (S.ld > .01) { if (c.reload > 0) S.lt = c.reload; mix(o, read(a1, 'reload', (S.lt || 0) * C.reload.secs, false), S.ld, UPPER); }
        if (c.guard && has('guard')) go('gd', 1, 12); else go('gd', 0, 8); if (S.gd > .01) mix(o, read(a1, 'guard', S.t, true), S.gd * (1 - on), null), on > .01 && mix(o, read(a1, 'guard', S.t, true), S.gd * on, UPPER);
        const want = c.play || '', key = want ? want + '#' + (c.id || 0) : ''; if (key !== S.name) { S.from.set(S.fresh ? o : S.last); S.fade = S.fresh ? 1 : 0; S.name = key; S.at = 0; S.what = want; }
        const [fi, fo] = once(S.what) || [.18, .22], loop = S.what && !once(S.what); if (S.what && has(S.what)) { S.at += dt; const T_ = c.at ?? S.at; read(a0, S.what, T_, loop); const stay = loop && S.v > .5; if (S.armed < .5 && HURT.has(S.what)) mix(a0, o, 1, ARMS); mix(o, a0, 1, stay ? UPPER : null); }
        if (S.fade < 1) { S.fade = min(1, S.fade + dt / (S.what ? fi : .2)); const w = 1 - ease(S.fade); mix(o, S.from, w); }
        S.last.set(o); S.fresh = false; const cl = C[S.what]?.curl || (S.aim > .5 || S.armed > .5 ? [.5, .95, .5] : S.gd > .5 ? [1.12, 1.12, 1] : v > 2.4 ? [.85, .85, 1] : head.rest || [.38, .38, 1]); for (let i = 0; i < 3; i++) S.curl[i] += (cl[i] - S.curl[i]) * (1 - exp(-dt * 16));
        go('pitch', (c.pitch || 0) * S.aim * (S.what && once(S.what) ? .3 : 1), 22); return o;
      },
      done(name) { return !once(name) || S.what !== name || S.at >= C[name].secs - (once(name)[1] * .4); }, secs: n => C[n]?.secs || 0, has,
    };
  }
  return { begin, has, C };
}
export { near };

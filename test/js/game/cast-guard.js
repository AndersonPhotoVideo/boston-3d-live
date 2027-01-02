const { min, max, hypot, sqrt, exp, sin, cos } = Math, lim = t => t < 0 ? 0 : t > 1 ? 1 : t;
const HERO = [['belly', 'Hips', 'Spine1', .150, .02, .02], ['chest', 'Spine1', 'Neck', .160, .04, -.06], ['head', 'Neck', 'Head', .108, .06, .11], ['armL', 'LeftArm', 'LeftForeArm', .056], ['armL', 'LeftForeArm', 'LeftHand', .044], ['fistL', 'LeftHand', 'LeftHandMiddle1', .046], ['armR', 'RightArm', 'RightForeArm', .056], ['armR', 'RightForeArm', 'RightHand', .044], ['fistR', 'RightHand', 'RightHandMiddle1', .046], ['legL', 'LeftUpLeg', 'LeftLeg', .084], ['legL', 'LeftLeg', 'LeftFoot', .060], ['legR', 'RightUpLeg', 'RightLeg', .084], ['legR', 'RightLeg', 'RightFoot', .060], ['footL', 'LeftFoot', 'LeftToeBase', .045], ['footR', 'RightFoot', 'RightToeBase', .045]];
const capsule = () => ({ part: '', r: 0, a: [0, 0, 0], b: [0, 0, 0] });

export function gap(p, q, n) {
  const ux = p.b[0] - p.a[0], uy = p.b[1] - p.a[1], uz = p.b[2] - p.a[2], vx = q.b[0] - q.a[0], vy = q.b[1] - q.a[1], vz = q.b[2] - q.a[2], wx = p.a[0] - q.a[0], wy = p.a[1] - q.a[1], wz = p.a[2] - q.a[2];
  const a = ux * ux + uy * uy + uz * uz || 1e-9, b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz || 1e-9, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz, D = a * c - b * b;
  let s = D > 1e-9 ? lim((b * e - c * d) / D) : .5, t = (b * s + e) / c; if (t < 0 || t > 1) { t = lim(t); s = lim((b * t - d) / a); }
  const x = wx + ux * s - vx * t, y = wy + uy * s - vy * t, z = wz + uz * s - vz * t, l = sqrt(x * x + y * y + z * z); n[0] = l > 1e-6 ? x / l : 0; n[1] = l > 1e-6 ? y / l : 0; n[2] = l > 1e-6 ? z / l : 1; return l - p.r - q.r;
}

const hips = c => [(c[0].a[0] + c[0].b[0]) / 2, (c[0].a[2] + c[0].b[2]) / 2];
export function meet(A, B, ax, az, bx, bz, out, loose = false) {
  const n = [0, 0, 0], fx = ax - bx, fz = az - bz, fl = hypot(fx, fz); out.deep = 0; out.x = out.z = 0; out.arms.length = 0; const ox = fl > .02 ? fx / fl : 1, oz = fl > .02 ? fz / fl : 0;
  for (const p of A) for (const q of B) {
    const deep = -gap(p, q, n); if (deep < .004) continue; const soft = /^(arm|fist)/.test(p.part) && q.part.startsWith('arm'); if (/^(arm|fist)/.test(p.part) || q.part.startsWith('arm')) out.arms.push([p.part, q.part, n[0], n[1], n[2], deep]); if (soft) continue;
    const u = loose ? 1 : .6; let x = n[0] * u + ox * (1 - u), z = n[2] * u + oz * (1 - u), l = hypot(x, z), to = x * ox + z * oz; if (loose && to < 0) { x -= to * ox; z -= to * oz; l = hypot(x, z); } if (l < .15 || !loose && to < 0) { x = ox; z = oz; l = 1; } x /= l; z /= l; const need = min(.4, deep / max(.45, hypot(n[0], n[2]))); if (need > out.deep) { out.deep = need; out.x = x; out.z = z; out.p = p.part; out.q = q.part; }
  }
  return out;
}

export function createGuard(G, people, env, hull) {
  const { state } = G, hero = HERO.map(capsule), shod = hero.slice(0, -2), pool = [], list = [], hit = { deep: 0, x: 0, z: 0, arms: [] }, p0 = { x: 0, z: 0 }, stats = { pairs: 0, worst: 0, left: 0, touching: 0 }; let mates = 0, here = false; env.bodies = [];
  const bound = (o, c) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of c) for (const e of [p.a, p.b]) { x0 = min(x0, e[0]); x1 = max(x1, e[0]); z0 = min(z0, e[2]); z1 = max(z1, e[2]); } o.cx = (x0 + x1) / 2; o.cz = (z0 + z1) / 2; o.cr = hypot(x1 - x0, z1 - z0) / 2 + .2; };
  const me = { a: null, caps: hero, cx: 0, cz: 0, cr: 0, ran: 0, kind: 'me' };
  function carry(o, x, z) { for (const c of o.caps) { c.a[0] += x; c.b[0] += x; c.a[2] += z; c.b[2] += z; } o.cx += x; o.cz += z; }
  function mine() {
    const w = G.host.walker, get = w.bone; if (w.mix > .5 && get?.('Hips')) {
      const V = mine.v ||= new G.T.Vector3(), at = (o, n) => { get(n).getWorldPosition(V); o[0] = V.x; o[1] = V.y; o[2] = V.z; };
      const coat = get('Hips').parent?.userData.rig?.suit ? .02 : 0; HERO.forEach(([part, a, b, r, da = 0, db = 0], i) => { const c = hero[i]; c.part = part; c.r = r + (r > .08 && part !== 'head' ? coat : 0); at(c.a, a); const m = get(b); if (m) at(c.b, b); else { c.b[0] = c.a[0]; c.b[1] = c.a[1]; c.b[2] = c.a[2]; } c.a[1] += da; c.b[1] += db; }); me.caps = hero;
    } else { const c = mine.one ||= [capsule()]; c[0].part = 'chest'; c[0].r = .26; c[0].a[0] = c[0].b[0] = G.me.x; c[0].a[2] = c[0].b[2] = G.me.z; c[0].a[1] = G.me.y + .3; c[0].b[1] = G.me.y + 1.5; me.caps = c; }
    bound(me, me.caps);
  }
  function gather(a, kind, data) { const o = pool[list.length] ||= { caps: Array.from({ length: 12 }, capsule) }; if (!hull.wrap(a, o.caps, data)) return; o.a = a; o.kind = kind; o.ran = 0; bound(o, o.caps); list.push(o); }
  function shift(o, x, z) {
    const a = o.a; if (o.kind === 'me') { const X = state.x, Z = state.z; G.city.world.moveWalker(state, x, z); return hypot(state.x - X, state.z - Z); }
    if (a.body) { const T = a.body; env.free = !!(a.floor || a.indoors); env.slide(Object.assign(p0, { x: T.p[0], z: T.p[2] }), x, z, .2); const X = p0.x - T.p[0], Z = p0.z - T.p[2], l = hypot(x, z) || 1, into = (T.v[0] * x + T.v[2] * z) / l; T.p[0] += X; T.p[2] += Z; T.sx += X; T.sz += Z; T.keep[0] += X; T.keep[2] += Z; a.x += X; a.z += Z; if (into < 0) { T.v[0] -= into * x / l * .9; T.v[2] -= into * z / l * .9; } return hypot(X, Z); }
    const X = a.x, Z = a.z; if (o.kind === 'crowd') { p0.x = X; p0.z = Z; G.city.world.moveWalker(p0, x, z, .24); a.x = p0.x; a.z = p0.z; } else { people.slide(a, x, z); a.shoveX = (a.shoveX || 0) + a.x - X; a.shoveZ = (a.shoveZ || 0) + a.z - Z; } return hypot(a.x - X, a.z - Z);
  }
  function give(a, part, x, y, z, deep) {
    const s = part === 'armR' ? 1 : 0, t = s ? a.armR : a.armL; if (!t || t.k < .1 || a.body) return false; const g = a.yield_ ||= { L: [0, 0, 0], R: [0, 0, 0] }, v = s ? g.R : g.L, c = cos(a.h), n = sin(a.h), m = deep * .7;
    v[0] += (c * x + n * z) * (s ? 1 : -1) * m; v[1] += y * m; v[2] += -(n * x - c * z) * m; const l = hypot(...v), most = .26; if (l > most) for (let i = 0; i < 3; i++) v[i] *= most / l; a.yields = true; return true;
  }
  const fixed = o => o.a.sitTo > .1 || o.a.sit > .3 || o.a.mount_;
  const share = o => { const a = o.a; if (a.body) return G.host.walker.hero?.S?.play || state.burst ? .95 : .4; if (fixed(o)) return 0; if (a.mind) return 1; return min(.8, (o.kind === 'crowd' ? .5 : .1) + (a.press_ || 0) * .5); };
  function part(A, B, wa, wb, dt) {
    const loose = A.a?.body || B.a?.body; meet(worn(A, B), B.caps, ...hips(A.caps), ...hips(B.caps), hit, !!loose); stats.pairs++; if (hit.deep > stats.worst) { stats.worst = hit.deep; stats.one = A.a; stats.two = B.a; } if (hit.deep || hit.arms.length) stats.touching++;
    for (const [p, q, x, y, z, deep] of hit.arms) { if (q.startsWith('arm') && B.a) give(B.a, q, -x, -y, -z, deep); if (p.startsWith('arm') && A.a) give(A.a, p, x, y, z, deep); }
    if (hit.deep < .006) return; const d = min(hit.deep - .004, dt * 3), { x, z } = hit;
    const sum = wa + wb || 1, db = d * wb / sum, got = db > 1e-5 ? shift(B, -x * db, -z * db) : 0, rest = d - got; B.ran += got; if (rest > 1e-5 && (wa > 0 || A.kind === 'me' && rest > d * .5)) A.ran += shift(A, x * rest, z * rest);
  }
  const worn = (A, B) => A.kind === 'me' && A.caps === hero && !B.a.body?.phase ? shod : A.caps, close = (A, B) => hypot(A.cx - B.cx, A.cz - B.cz) < A.cr + B.cr, rivals = (A, B) => (A.a.mind || B.a.mind || A.a.body || B.a.body) && close(A, B), heavy = o => fixed(o) ? 0 : !o.a.body ? .6 : o.a.body.phase ? .3 : .4;
  function press(A, B, wa, wb, most) {
    meet(worn(A, B), B.caps, ...hips(A.caps), ...hips(B.caps), hit, !!(A.a?.body || B.a?.body)); stats.left = max(stats.left, hit.deep); if (hit.deep < .006) return false; const { x, z, p, q } = hit, sum = wa + wb || 1, d = hit.deep - .003; let any = false;
    for (const [o, s, w, part] of [[B, -1, wb, q], [A, 1, wa, p]]) {
      const m = w && min(d * w / sum, most - o.ran); if (m < 1e-4) continue; const a = o.a, X = a.x, Z = a.z; shift(o, x * s * m, z * s * m); const gx = a.x - X, gz = a.z - Z; if (hypot(gx, gz) < 1e-5) continue; o.ran += hypot(gx, gz); any = o.moved = true; carry(o, gx, gz);
      if (!a.body && part.startsWith('leg')) { const i = part === 'legR' ? 1 : 0; if (!a.up[i]) { a.fx[i] += gx; a.fz[i] += gz; } }
    }
    return any;
  }
  function settle(dt, redraw) {
    stats.left = 0; if (!mates) return; const data = people.D.data, most = dt * 6 + .015; for (let i = 0; i < mates; i++) { const o = list[i]; o.moved = false; o.gone = o.a.freed || o.a.hidden || !hull.wrap(o.a, o.caps, data); if (!o.gone) bound(o, o.caps); }
    for (let pass = 0; pass < 5; pass++) {
      stats.left = 0; let any = false; for (let i = 0; i < mates; i++) { const o = list[i]; if (here && !o.gone && !fixed(o) && close(me, o) && press(me, o, 0, 1, most)) any = o.a.near_ = true; }
      for (let i = 0; i < mates; i++) for (let j = i + 1; j < mates; j++) { const A = list[i], B = list[j]; if (!A.gone && !B.gone && rivals(A, B) && press(A, B, heavy(A), heavy(B), most)) any = true; }
      if (!any) break; for (let i = 0; i < mates; i++) { const o = list[i]; if (o.moved && !o.a.body) { redraw(o.a); hull.wrap(o.a, o.caps, data); bound(o, o.caps); } o.moved = false; }
    }
  }
  function update(dt) {
    stats.pairs = stats.worst = stats.touching = 0; list.length = 0; env.bodies.length = 0; for (const a of people.all) if (a.yields) { let l = 0; const k = exp(-dt * 7); for (const v of [a.yield_.L, a.yield_.R]) for (let i = 0; i < 3; i++) { v[i] *= k; l += Math.abs(v[i]); } if (l < .002) a.yields = false; }
    const X = G.me.x, Z = G.me.z, Y = G.me.y, on = !G.me.car && !state.fly && !state.overview && !G.mods.cast?.ride?.on && !G.mods.cast?.player.locked; for (const a of people.all) { if (list.length > 15) break; if (a.hidden || a.freed || !a.solid || a.fade < .4 || a.indoors !== !!G.me.inside || Math.abs(a.y - Y) > 3) continue; const d = (a.x - X) ** 2 + (a.z - Z) ** 2; if (d < (a.mind || a.body ? 400 : 16)) gather(a, 'cast', people.D?.data); }
    const own = list.length, c = G.life?.people; if (on && !G.me.inside && c?.all && c.data) for (const a of c.all) { if (list.length > 23) break; if (a.on === false || !(a.row >= 0) || a.does === 'down' || a.body || Math.abs(a.x - X) > 2 || Math.abs(a.z - Z) > 2 || Math.abs(a.y - Y) > 1.5) continue; gather(a, 'crowd', c.data); }
    mates = own; here = on && list.length > 0; if (here) {
      mine(); const s = state.wish; for (const o of list) {
        const a = o.a; if (!close(me, o)) { a.near_ = false; a.press_ = max(0, (a.press_ || 0) - dt); continue; }
        const w = share(o), free = !a.mind && !a.body, pushing = free && s && hypot(s.x, s.z) > .5 && (a.x - X) * s.x + (a.z - Z) * s.z > 0, lead = free && s && !state.burst ? dt : 0; a.press_ = max(0, min(3, (a.press_ || 0) + (pushing && a.near_ ? dt : -dt)));
        hit.deep = 0; if (lead) carry(me, s.x * lead, s.z * lead); if (!(fixed(o) && a.press_ > 2)) part(me, o, 1 - w, w, dt); if (lead) carry(me, -s.x * lead, -s.z * lead); a.near_ = hit.deep > 0;
      }
      for (const p of me.caps === hero ? shod : me.caps) env.bodies.push(p);
    }
    for (let i = 0; i < own; i++) for (let j = i + 1; j < own; j++) if (rivals(list[i], list[j])) { const A = list[i], B = list[j], u = heavy(A), v = heavy(B); if (u + v) part(A, B, u, v, dt); }
    for (let i = 0; i < own; i++) if (!list[i].a.body) for (const p of list[i].caps) env.bodies.push(p);
  }
  const lean = (a, k) => { const g = a.yield_; for (const [t, v] of [[a.armL, g.L], [a.armR, g.R]]) { t.x += v[0] * k; t.y += v[1] * k; t.z += v[2] * k; } };
  return { update, settle, lean, stats, mine: () => { mine(); return me.caps === hero ? shod : me.caps; } };
}

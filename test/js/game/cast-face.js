import { JAW as BITE } from '../life/people-draw.js';

const { sin, cos, min, max, abs, hypot, sqrt, random, atan2, exp, PI } = Math, HEAD = 4;
export const EYE = 40, LID = 41, JAW = 42, BROW = 44;

const FACE = {
  m1: [-.0139, 1.6705, .0307, 0xd09a86], m2: [-.003, 1.6156, .033, 0xd4937f], m3: [0, 0, .032, 0x8a6a5c], m4: [-.0152, 1.702, .032, 0x7d4a34], m5: [.0044, 1.6474, .0344, 0xc99478], m6: [.0052, 1.591, .0321, 0xd6a198],
  f1: [-.002, 1.5225, .034, 0xb98058], f2: [-.0006, 1.4925, .0321, 0xc4a192], f3: [0, 1.4918, .037, 0xc98f7c], f4: [-.0008, 1.5423, .0352, 0xb07c68],
};
const EAR = { m1: [[-.005, 1.645], [-.005, 1.636]], m4: [[-.025, 1.677], [-.028, 1.683]], f2: [null, [-.029, 1.464]] };
const ease = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const bite = ([x, y, w, z], p) => { const u = min(1, abs(p[0] - x) / w), s = max(0, y - p[1]); return BITE.turn * max(sqrt(1 - u * u), ease(0, .03, s)) * (1 - ease(.055, .10, s)) * (1 - ease(.035, .11, p[2] - z)); };

export function faces(T, K, M) {
  const [cx, cy, s, skin] = FACE[M.F.name] || FACE.m1, { fit, put, ball } = K, m = M.F.mouth, f = { x: cx, y: cy || M.eye, s, mx: m[0], my: m[1], mw: m[2], mz: m[3], skin };
  const near = (x, y) => { const h = M.hit([x, y, .02], [0, 0, -1], [HEAD]); return h ? .02 - h : M.face; };
  const mark = (g, kind, y, z, a = 1, x = 0) => { const n = g.attributes.position.count, B = g.attributes.bone, W = g.attributes.wt; for (let i = 0; i < n; i++) { B.setXYZ(i, kind, y, z); W.setXY(i, a, x); } return g; };
  f.near = near; f.mark = mark; f.side = (s, y, z) => M.head.x + s * (M.hit([M.head.x, y, z], [s, 0, 0], [HEAD], .2) || M.head.w);
  f.ear = s => { const e = EAR[M.F.name]?.[s > 0 ? 1 : 0]; return e && [f.side(s, e[1], e[0]), e[1], e[0]]; };
  f.eyes = ({ iris = 0x4a3426, r = .0168, up = .42, low = .52, out = .42, lid = skin, lash = 0x2a1a16, white = 0xece8e0 } = {}) => [-1, 1].map(q => {
    const x = cx + q * s, y = f.y, z = min(near(x, y), near(x, y - .006), near(x, y + .006)) + r * (1 - out), at = [x, y, z], cap = (R, a, ink) => mark(fit(put(new T.SphereGeometry(R, 14, 4, 0, PI * 2, 0, a), { at, turn: [-PI / 2, 0, 0] }), ink, HEAD), EYE, y, z, 1, x), half = (o, ink, a, move) => mark(fit(put(put(o, { turn: [a, 0, 0] }), { at }), ink, HEAD), LID, y, z, move, x);
    return [ball(r, white, HEAD, { at }, 16), cap(r * 1.012, .50, iris), cap(r * 1.024, .24, 0x0c0a0a), mark(ball(r * .12, 0xffffff, HEAD, { at: [x + r * .22, y + r * .26, z - r * .925] }, 6), EYE, y, z, 1, x),
      half(new T.SphereGeometry(r * 1.09, 16, 6, 0, PI * 2, 0, PI / 2), lid, up, -(up + low * .72)), half(new T.SphereGeometry(r * 1.075, 16, 6, 0, PI * 2, PI / 2, PI / 2), lid, -low, low * .28), half(new T.TorusGeometry(r * 1.095, r * .062, 5, 16, PI).rotateX(-PI / 2), lash, up, -(up + low * .72))];
  });
  f.brows = (ink, { w = .019, r = .0046, y = .023, tilt = .02, bushy = 1 } = {}) => [-1, 1].map(q => {
    const n = 7, pts = [...Array(n)].map((_, i) => { const u = i / (n - 1), x = cx + q * (s - w * .95 + u * w * 2), h = f.y + y + sin(u * PI * .8) * .005 + (u - .5) * tilt * .1; return [x, h, min(near(x, h), near(x, h + .004)) - r * .2]; }), g = K.cord(pts, 1, ink, HEAD, {}, 14), p = g.attributes.position, c = new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v))), v = new T.Vector3();
    const x0 = pts[0][0], dx = pts[n - 1][0] - x0; mark(g, BROW, 0, 0);
    const mid = [...Array(15)].map((_, i) => c.getPointAt(i / 14)); let o = 0; const uv = []; for (let i = 0; i < 14; i++) for (let k = 0; k < 6; k++) uv.push(i, i, i + 1, i, i + 1, i + 1);
    for (; o < p.count; o++) { let b = 9, m = 0; for (const e of [uv[o], uv[o] ? uv[o] - 1 : 1, min(14, uv[o] + 1)]) { v.fromBufferAttribute(p, o).sub(mid[e]); const d = abs(v.length() - 1); if (d < b) { b = d; m = e; } } const u = m / 14, k = r * (.35 + .75 * sin(PI * min(1, .22 + u * .74))) * bushy; v.fromBufferAttribute(p, o).sub(mid[m]).multiplyScalar(k); p.setXYZ(o, mid[m].x + v.x, mid[m].y + v.y, mid[m].z + v.z * .8); g.attributes.wt.setX(o, 1 - (p.getX(o) - x0) / dx * 2); }
    return g;
  });
  f.bite = p => bite(m, p);
  f.jaw = g => { const p = g.attributes.position, B = g.attributes.bone, W = g.attributes.wt; for (let i = 0; i < p.count; i++) if (B.getX(i) === HEAD && p.getY(i) < f.my) { B.setXYZ(i, JAW, f.my + BITE.up, BITE.back); W.setXY(i, bite(m, [p.getX(i), p.getY(i), p.getZ(i)]), 0); } return g; };
  f.teeth = ink => { const n = 10, g = [], at = (i, y) => { const u = i / n * 2 - 1; return [f.mx + u * f.mw * .8, f.my + y * (1 - .4 * u ** 4), near(f.mx + u * f.mw * .8, f.my + .002) + .0070 + .004 * u * u]; }; for (let i = 0; i < n; i++) { const A = at(i, .003), B = at(i + 1, .003), C = at(i + 1, -.0046), D = at(i, -.0046); for (const v of [A, B, C, A, C, D]) g.push(...v); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(g, 3)); o.computeVertexNormals(); return fit(o, ink, HEAD); };
  return f;
}

export const still = () => ({ blink: 0, open: 0, brow: 0, cross: 0, gx: 0, gy: 0, round: 0, t: random() * 3, b: 0, s: 0, say: 0, beat: 0, want: 0, wide: 0, up: 0, upTo: 0, dx: 0, dy: 0 });
const ang = a => atan2(sin(a), cos(a));

export function live(a, f, dt, talking, eye, level) {
  f.t -= dt; if (f.t < 0) { f.t = random() < .16 ? .24 : 1.6 + random() * 3.6; f.b = .17; }
  f.b = max(0, f.b - dt); const shut = f.b > 0 ? sin(PI * f.b / .17) ** .6 : 0, out = a.fall || a.down, sore = a.act === 'hurt' || a.act === 'hot';
  const lid = out ? 1 : max(shut, sore ? .85 : a.act === 'dizzy' ? .45 : a.mind ? .16 : 0); f.blink += (lid - f.blink) * min(1, dt * 45);
  if (talking && level !== undefined && level !== null) { f.beat = 0; f.want = level; f.wide += (level > .5 ? .8 : .1) * dt; if (random() < dt * 1.4) f.upTo = random() * 1.5 - .35; }
  else if (talking) { f.beat -= dt; if (f.beat < 0) { const rest = random() < .13; f.beat = rest ? .22 + random() * .2 : .075 + random() * .085; f.want = rest ? 0 : f.want > .45 ? .12 + random() * .2 : .5 + random() * .5; f.wide = random() < .3 ? 1 : random() * .3; if (random() < .16) f.upTo = random() * 1.5 - .35; } }
  else { f.want = a.act === 'cheer' || a.base === 'dance' ? .7 : sore ? .8 : a.act === 'puff' ? .25 : 0; f.wide = a.act === 'puff' ? 1 : 0; f.beat = 0; f.upTo = a.act === 'cheer' ? 1 : a.act === 'shrug' ? 1.1 : 0; }
  f.open += (f.want - f.open) * min(1, dt * 26); f.round += (f.wide - f.round) * min(1, dt * 18); f.brow += (f.upTo - f.brow) * min(1, dt * 9); f.cross += ((a.mind || a.act === 'point' ? 1 : 0) - f.cross) * min(1, dt * 8);
  f.s -= dt; if (f.s < 0) { f.s = .5 + random() * 1.8; f.dx = (random() - .5) * .24; f.dy = (random() - .5) * .12; }
  let x = f.dx, y = f.dy; if (eye) { const h = a.h - (a.look || 0) * .9, d = ang(atan2(eye.x - a.x, -(eye.z - a.z)) - h), l = hypot(eye.x - a.x, eye.z - a.z); if (abs(d) < 1.3) { x = d * .85 + f.dx * .35; y = atan2(eye.y - a.y - a.height * .93, l) * .8 + f.dy * .35; } }
  const k = min(1, dt * 24); f.gx += (max(-.5, min(.5, x)) - f.gx) * k; f.gy += (max(-.3, min(.3, y)) - f.gy) * k;
}

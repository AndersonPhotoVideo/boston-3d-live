const { sin, cos, min, max, abs, hypot, sqrt, random, atan2, exp, PI } = Math, HEAD = 4;
export const EYE = 40, LID = 41, JAW = 42, MOUTH = 43, BROW = 44;

const FACE = {
  m1: [-.0139, 1.6705, .0307, -.0147, 1.606, 0xd09a86, 0x9c5a52], m2: [-.003, 1.6156, .033, -.0026, 1.5435, 0xd4937f, 0xa8604f], m3: [0, 0, .032, 0, 0, 0x8a6a5c, 0x6e4038], m4: [-.0152, 1.702, .032, -.0129, 1.6235, 0x7d4a34, 0x5e3128],
  m5: [.0044, 1.6474, .0344, .0062, 1.5777, 0xc99478, 0x9c5a4e], m6: [.0052, 1.591, .0321, .0062, 1.528, 0xd6a198, 0xa8605a], f1: [-.002, 1.5225, .034, -.0013, 1.4525, 0xb98058, 0x8c4a3c], f2: [-.0006, 1.4925, .0321, -.0016, 1.4327, 0xc4a192, 0x9c5a55],
  f3: [0, 1.4918, .037, .0037, 1.4407, 0xc98f7c, 0xa3473f], f4: [-.0008, 1.5423, .0352, 0, 1.4773, 0xb07c68, 0x9a463f],
};

export function faces(T, K, M) {
  const [cx, cy, s, mx, my, skin, lip] = FACE[M.F.name] || FACE.m1, { fit, put, ball } = K, f = { x: cx, y: cy || M.eye, s, mx, my: my || M.eye - .065, skin, lip };
  const near = (x, y) => { const h = M.hit([x, y, .02], [0, 0, -1], [HEAD]); return h ? .02 - h : M.face; };
  const mark = (g, kind, y, z, a = 1, x = 0) => { const n = g.attributes.position.count, B = g.attributes.bone, W = g.attributes.wt; for (let i = 0; i < n; i++) { B.setXYZ(i, kind, y, z); W.setXY(i, a, x); } return g; };
  f.near = near; f.mark = mark;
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
  f.mouth = ({ w = .023, deep = .024, teeth = 0xf2eee4, ink = lip, out = .003, z0 } = {}) => {
    const N = 12, Z = x => (z0 ?? min(near(x, f.my), near(x, f.my - .006))) - out, sheet = (u0, u1, v0, v1, hex, lift) => { const g = [], pt = (i, k) => { const u = u0 + (u1 - u0) * i / N, d = deep * sqrt(max(0, 1 - u * u)) ** .8, x = f.mx + u * w; return [x, f.my + .0025 * (1 - u * u) - d * (v0 + (v1 - v0) * k), Z(x) - lift]; }; for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const A = pt(i, k / 3), B = pt(i + 1, k / 3), C = pt(i + 1, (k + 1) / 3), E = pt(i, (k + 1) / 3); for (const v of [A, B, C, A, C, E]) g.push(...v); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(g, 3)); o.computeVertexNormals(); return mark(fit(o, hex, HEAD), MOUTH, f.my, 0, 1, f.mx); };
    const edge = [...Array(9)].map((_, i) => { const u = i / 4 - 1, x = f.mx + u * w; return [x, f.my + .0025 * (1 - u * u) - deep * sqrt(max(0, 1 - u * u)) ** .8, Z(x) - .001]; });
    return [sheet(-1, 1, 0, 1, 0x3d0d12, 0), sheet(-.72, .72, .62, 1, 0xb8484c, .0008), sheet(-.8, .8, 0, .30, teeth, .0012), mark(K.cord(edge, .0034, ink, HEAD, {}, 16), MOUTH, f.my, 0, 1, f.mx)];
  };
  f.jaw = (g, py = f.my + .03, pz = .01, soft = .012) => { const p = g.attributes.position, B = g.attributes.bone, W = g.attributes.wt; for (let i = 0; i < p.count; i++) if (B.getX(i) === HEAD && p.getY(i) < f.my) { B.setXYZ(i, JAW, py, pz); W.setXY(i, min(1, (f.my - p.getY(i)) / soft) * .17, 0); } return g; };
  return f;
}

export const still = () => ({ blink: 0, open: 0, brow: 0, cross: 0, gx: 0, gy: 0, round: 0, t: random() * 3, b: 0, s: 0, say: 0, beat: 0, want: 0, wide: 0, up: 0, upTo: 0, dx: 0, dy: 0 });
const ang = a => atan2(sin(a), cos(a));

export function live(a, f, dt, talking, eye) {
  f.t -= dt; if (f.t < 0) { f.t = random() < .16 ? .24 : 1.6 + random() * 3.6; f.b = .17; }
  f.b = max(0, f.b - dt); const shut = f.b > 0 ? sin(PI * f.b / .17) ** .6 : 0, out = a.fall || a.down, sore = a.act === 'hurt' || a.act === 'hot';
  const lid = out ? 1 : max(shut, sore ? .85 : a.act === 'dizzy' ? .45 : a.mind ? .16 : 0); f.blink += (lid - f.blink) * min(1, dt * 45);
  if (talking) { f.beat -= dt; if (f.beat < 0) { const rest = random() < .13; f.beat = rest ? .22 + random() * .2 : .075 + random() * .085; f.want = rest ? 0 : f.want > .45 ? .12 + random() * .2 : .5 + random() * .5; f.wide = random() < .3 ? 1 : random() * .3; if (random() < .16) f.upTo = random() * 1.5 - .35; } }
  else { f.want = a.act === 'cheer' || a.base === 'dance' ? .7 : sore ? .8 : a.act === 'puff' ? .25 : 0; f.wide = a.act === 'puff' ? 1 : 0; f.beat = 0; f.upTo = a.act === 'cheer' ? 1 : a.act === 'shrug' ? 1.1 : 0; }
  f.open += (f.want - f.open) * min(1, dt * 26); f.round += (f.wide - f.round) * min(1, dt * 18); f.brow += (f.upTo - f.brow) * min(1, dt * 9); f.cross += ((a.mind || a.act === 'point' ? 1 : 0) - f.cross) * min(1, dt * 8);
  f.s -= dt; if (f.s < 0) { f.s = .5 + random() * 1.8; f.dx = (random() - .5) * .24; f.dy = (random() - .5) * .12; }
  let x = f.dx, y = f.dy; if (eye) { const h = a.h - (a.look || 0) * .9, d = ang(atan2(eye.x - a.x, -(eye.z - a.z)) - h), l = hypot(eye.x - a.x, eye.z - a.z); if (abs(d) < 1.3) { x = d * .85 + f.dx * .35; y = atan2(eye.y - a.y - a.height * .93, l) * .8 + f.dy * .35; } }
  const k = min(1, dt * 24); f.gx += (max(-.5, min(.5, x)) - f.gx) * k; f.gy += (max(-.3, min(.3, y)) - f.gy) * k;
}

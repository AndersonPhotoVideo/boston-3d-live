import { drawSteps, HEAD_TEXELS, ROW } from '../life/people-draw.js';
import { feet, step, pose } from '../life/people-motion.js';
import { TOPS, LOWS } from '../life/people.js';

const TAU = Math.PI * 2, { sin, cos, hypot, atan2, min, max, floor, exp } = Math;
const near = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };

export function createCrowd(T, { scene, mobile }) {
  let D = null, asked = false, folk = [], place = null;
  const rows = mobile ? [0, 12, 16] : [12, 26, 26], used = [0, 0, 0];
  async function load() {
    asked = true;
    try { const g = drawSteps(T, mobile, rows); let r = g.next(); while (!r.done) r = g.next(await r.value); D = r.value; D.group.name = 'Visitors'; D.group.userData.indoors = true; D.group.visible = false; scene.add(D.group); if (place) fill(); }
    catch (e) { asked = false; console.warn(e); }
  }
  function fill() {
    folk = []; if (!D || !place) return;
    let seed = 11; const rand = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, pick = a => a[floor(rand() * a.length)], figs = D.meta.figures, most = mobile ? 34 : 90;
    for (const p of place.kit.paths) {
      const pts = p.points, still = pts.length === 1; let L = 0; const at = [0]; for (let i = 1; i < pts.length; i++) at.push(L += hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
      const n = still ? p.n : max(1, Math.round(min(p.n > 2 ? p.n : 99, L / (mobile ? 17 : 8)))), loop = !still && hypot(pts[0][0] - pts.at(-1)[0], pts[0][2] - pts.at(-1)[2]) < .1;
      for (let i = 0; i < n && folk.length < most; i++) {
        const fig = floor(rand() * figs.length), F = figs[fig], arm = () => ({ k: 0, x: .1, y: -.1, z: -.2, out: .5 }), turn = i / n * TAU + rand() * .5;
        folk.push({ pts, at, L, loop, still, s: rand() * L, dir: rand() > .5 ? 1 : -1, side: .15 + rand() * .5, off: 0, want: 1 + rand() * .35, hold: 0, spot: still ? [pts[0][0] + cos(turn) * .55, pts[0][2] + sin(turn) * .55, turn + Math.PI / 2 * 3] : null, fig, F, B: D.bodies[fig],
          top: F.lum[0] && rand() > .2 ? pick(TOPS) : 0, low: F.lum[1] && rand() > .4 ? pick(LOWS) : 0, warm: false, x: 0, y: 0, z: 0, fy0: pts[0][1], h: 0, v: 0, gv: 0, wh: 0, ph: rand(), still_: 0, held: 0, steps: 0, t: rand() * 50, seed: rand() * TAU, size: .97 + rand() * .06, lean: 0, crouch: 0, look: 0, nod: 0, chest: 0,
          fx: [0, 0], fz: [0, 0], fh: [0, 0], fy: [0, 0], nx: [0, 0], nz: [0, 0], nh: [0, 0], ny: [0, 0], up: [0, 0], swing: .75 + rand() * .5, bend: rand() * .2, wide: rand() * .03, stride: .93 + rand() * .14, foot: .85 + rand() * .35, toe: .03 + rand() * .16, sway: .7 + rand() * .6, sit: 0, seat: .45, hurt: 0, armL: arm(), armR: arm() });
        folk.at(-1).fold = p.n;
      }
    }
  }
  const spot = (a, s) => { let i = 1; while (i < a.at.length - 1 && a.at[i] < s) i++; const p = a.pts[i - 1], q = a.pts[i], l = a.at[i] - a.at[i - 1] || 1, t = (s - a.at[i - 1]) / l; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, (q[0] - p[0]) / l, (q[2] - p[2]) / l]; };
  return {
    show(it) { place = it; if (it?.kit.paths.length) { if (!asked) load(); else fill(); } else folk = []; if (D) D.group.visible = !!it; },
    ready() { if (!asked) load(); }, get group() { return D?.group; },
    get folk() { return folk; },
    update(dt, feetAt, camera, toCity, toRoom) {
      if (!D || !place) return; D.group.visible = true; dt = min(dt, .05);
      const stage = place.stage, p = place.place, data = D.data, eye = toRoom(p, camera.position.x, camera.position.z), ey = camera.position.y - p.y, list = [];
      const ground = (x, z, ref) => { const q = toRoom(p, x, z); return p.y + (stage.height(q[0], q[1], ref - p.y + .2) ?? ref - p.y); };
      for (const a of folk) {
        const ox = a.x, oz = a.z; let rx, rz, ry;
        if (a.still) { [rx, rz] = a.spot; ry = a.pts[0][1]; a.want = 0; }
        else {
          const me = spot(a, a.s), tx = me[3] * a.dir, tz = me[4] * a.dir, dx = feetAt.x - (me[0] - tz * a.off), dz = feetAt.z - (me[2] + tx * a.off), along = dx * tx + dz * tz, across = -dx * tz + dz * tx, close = Math.abs(feetAt.y - me[1]) < 1.5 && along > -.3 && along < 1.6 && Math.abs(across) < .7;
          let go = close && along < .8 ? 0 : 1;
          for (const b of list) { const q = b[1]; if (q.still) continue; const ex = q.rx - a.rx, ez = q.rz - a.rz, f = ex * tx + ez * tz; if (f > .1 && f < 1 && Math.abs(-ex * tz + ez * tx) < .4 && Math.abs(q.ry - me[1]) < 1 && q.dir === a.dir && q.pts === a.pts) go = .2; }
          if (!a.loop) go = min(go, max(.12, (a.dir > 0 ? a.L - a.s : a.s) / .9));
          a.pace = (a.pace || 0) + (a.want * go - (a.pace || 0)) * (1 - exp(-dt * 4)); a.s += a.dir * a.pace * dt;
          if (a.loop) a.s = (a.s + a.L) % a.L; else if (a.s < 0 || a.s > a.L) { a.dir *= -1; a.s = max(0, min(a.L, a.s)); a.off = -a.off; a.pace = 0; }
          a.off += ((close ? a.side * (across > 0 ? 1 : -1) * -1.2 : a.side) - a.off) * (1 - exp(-dt * 1.6));
          const c = spot(a, a.s), turn = v => a.loop ? (v + a.L) % a.L : max(0, min(a.L, v)), f = spot(a, turn(a.s + .5)), g = spot(a, turn(a.s - .5)), ux = f[0] - g[0], uz = f[2] - g[2], ul = hypot(ux, uz) || 1; rx = (c[0] * 2 + f[0] + g[0]) / 4 - uz / ul * a.dir * a.off; rz = (c[2] * 2 + f[2] + g[2]) / 4 + ux / ul * a.dir * a.off; ry = c[1];
        }
        a.rx = rx; a.rz = rz; a.ry = ry = stage.height(rx, rz, ry + .3) ?? ry;
        const w = toCity(p, [rx, ry, rz]); a.x = w[0]; a.z = w[2]; a.y = a.warm ? a.y + (w[1] - a.y) * min(1, dt * 10) : w[1];
        a.d2 = (rx - eye[0]) ** 2 + (ry + 1 - ey) ** 2 + (rz - eye[1]) ** 2; a.inLens = hypot(rx - eye[0], rz - eye[1]) < 1 && Math.abs(ry + 1 - ey) < 1.4; a.ox = ox; a.oz = oz; list.push([a.d2, a]);
      }
      list.sort((a, b) => a[0] - b[0]); used.fill(0); const first = D.first, n0 = 13 ** 2, n1 = 34 ** 2;
      for (const [d2, a] of list) {
        if (d2 > 95 * 95) { a.warm = false; continue; }
        const G = (x, z) => ground(x, z, a.y), jump = !a.warm || hypot(a.x - a.ox, a.z - a.oz) > .6, vx = jump ? 0 : (a.x - a.ox) / (dt || 1), vz = jump ? 0 : (a.z - a.oz) / (dt || 1), v = hypot(vx, vz);
        if (jump) { a.warm = true; if (a.still) a.h = a.spot[2] + p.turn; else { const c = spot(a, a.s); a.h = atan2(c[3] * a.dir, -c[4] * a.dir) + p.turn; } a.v = 0; feet(a, a.B, G); a.still = a.still; }
        a.v += (v - a.v) * (1 - exp(-dt * 10)); if (v > .2) { const t = near(atan2(vx, -vz) - a.h) * (1 - exp(-dt * 6)); a.h += t; a.wh = dt ? t / dt : 0; } else a.wh = 0;
        a.t += dt; a.look = sin(a.t * .37 + a.seed) * .5 * max(0, sin(a.t * .11 + a.seed * 3)); a.nod = a.still ? sin(a.t * 1.3 + a.seed) * .04 : 0;
        const talk = a.still; a.still = a.v < .1 ? 1 : 0; step(a, a.B, dt, vx, vz, G);
        let l = d2 < n0 ? 0 : d2 < n1 ? 1 : 2; while (l < 3 && used[l] >= rows[l]) l++; if (l < 3 && !a.inLens) {
          const o = (first[l] + used[l]++) * ROW, F = a.F; pose(a, a.B, data, o + HEAD_TEXELS * 4);
          data[o] = a.x; data[o + 1] = a.y; data[o + 2] = a.z; data[o + 3] = a.size; data[o + 4] = a.fig; data[o + 5] = a.top; data[o + 6] = a.low; data[o + 7] = 0; data[o + 8] = 1; data[o + 9] = a.top ? F.lum[0] : 0; data[o + 10] = a.low ? F.lum[1] : 0; data[o + 11] = 0; data[o + 12] = F.joints[39]; data[o + 13] = F.joints[41] - .06; data[o + 14] = F.joints[51]; data[o + 15] = 0;
        }
        a.still = talk;
      }
      for (let l = 0; l < 3; l++) for (let r = first[l] + used[l]; r < first[l] + rows[l]; r++) data[r * ROW + 3] = 0;
      D.flush(used);
    },
  };
}

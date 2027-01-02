import { drawSteps, HEAD_TEXELS, ROW, JAW, KID } from '../life/people-draw.js';
import { faceLight } from './cast-skin.js';
import { feet, step, pose, ang, haste, steer } from '../life/people-motion.js';
import { launch, fall, write, getUp, shove, release, AIR, LIE, RISE, DONE } from '../life/people-fall.js';
import { ACTS, LOOPS, blank, reset } from './cast-acts.js';
import { LOOKS, OVER, dressing } from './cast-looks.js';
import { still, live } from './cast-face.js';
import { loadMoves, moving } from './cast-moves.js';
import { leadFigures, LEADS } from '../life/lead-figures.js';
import { COATS } from '../life/lead-coat.js';
import { createJolt, local, fling, knockdown } from './jolt.js';
import { createLead } from '../life/lead-rig.js';

const HELD = { guard: 'fists', windup: 'fists', jab: 'fists', punch: 'fists', hook: 'fists', shoot: 'gun', aim: 'gun', phone: 'phone', text: 'phone', drink: 'beer', puff: 'vape' };
const { sin, cos, min, max, abs, hypot, atan2, exp, PI } = Math;

export function createPeople(G, { env }) {
  const { T, scene, mobile } = G, rows = mobile ? [6, 16, 16] : [14, 16, 16], all = [], used = [0, 0, 0], wear = new Map(), order = [];
  let D = null, asked = null, W = null, ids = 0, own = null; const shown = [], rigs = {}, coming = {}, RIGS = { mack: 'm1' };
  const coated = (who, w) => !!COATS[who]?.[w];
  function rigged(who) {
    if (!D || !(who in RIGS) || who in rigs) return; rigs[who] = null;
    coming[who] = createLead(T, D, who, { mobile, fig: LOOKS[who]?.fig || RIGS[who] }).then(async f => { f.fresh = async list => { for (const m of list) { faceLight(m); G.light.wire?.(m); await G.renderer.compileAsync(m, G.camera, scene); } }; D.group.add(f.group); faceLight(f.group); G.light.wire?.(f.group); for (const t of f.textures) G.renderer.initTexture(t); await G.renderer.compileAsync(f.group, G.camera, scene); rigs[who] = f; }).catch(e => console.warn(who, e));
  }

  function ready() {
    return asked ||= (async () => {
      const g = drawSteps(T, mobile, rows); let r = g.next(); while (!r.done) r = g.next(await r.value);
      D = r.value; D.group.name = 'Cast'; D.group.userData.indoors = true; scene.add(D.group); faceLight(D.group); G.light.wire?.(D.group);
      W = dressing(T, D, mobile); D.group.add(W.group); G.light.wire?.(W.group);
      own = await leadFigures(T, D, { mobile, most: 3 }).catch(e => (console.warn('leads', e), null)); if (own) { D.group.add(own.group); faceLight(own.group); G.light.wire?.(own.group); }
      for (const a of all) dress(a); setTimeout(loadMoves, 1500);
    })().catch(e => { asked = null; console.error('cast', e); });
  }
  function dress(a) {
    const L = a.def, fig = max(0, D.meta.figures.findIndex(f => f.name === L.fig)), F = D.meta.figures[fig];
    a.own = LEADS[L.key] ?? (a.who === 'mack' && L.fig === 'm1' && (!L.wear || coated(a.who, L.wear)) ? LEADS.mack : undefined); a.fine = a.own !== undefined || a.who === 'mack' && L.fig === 'm1'; a.fig = fig; a.F = F; a.B = D.bodies[fig]; a.top = L.top || 0; a.low = L.low || 0; a.hair = L.hair || 0; a.warm = false; W.want(a.def, a.prop); a.rig = L.key in RIGS || a.who in RIGS && (!L.wear || OVER.has(L.wear) || coated(a.who, L.wear)) ? L.key in RIGS ? L.key : a.who : ''; rigged(a.rig); if (a.rig && coated(a.who, L.wear)) coming[a.rig]?.then(() => rigs[a.rig]?.want(L.wear));
  }
  const arm = () => ({ k: 0, x: .1, y: -.1, z: -.2, out: .5 });
  const probe = { x: 0, z: 0 };

  class Actor {
    constructor(who, opts) {
      const look = typeof who === 'string' ? LOOKS[who] || LOOKS.goon : { ...(LOOKS[who.like] || LOOKS.goon), ...who, key: who.key || JSON.stringify(who) }, g = look.gait || {}, seed = (++ids * 1.618) % 6.28;
      Object.assign(this, { id: 'cast-' + ids, kind: 'person', who: typeof who === 'string' ? who : who.like || 'extra', name: look.name || '', def: look, look: 0, seed, size: look.size || 1, r: look.girth || .27, B: null, F: null, x: 0, y: 0, z: 0, h: 0, v: 0, gv: 0, wh: 0, ph: 0, still: 1, held: 1, steps: 0, t: seed * 9, lean: 0, girth: look.girth || .27, leanTo: g.lean || 0, crouch: 0, chest: 0, nod: 0, sit: 0, sitTo: 0, seat: .45, hurt: 0,
        fx: [0, 0], fz: [0, 0], fh: [0, 0], fy: [0, 0], nx: [0, 0], nz: [0, 0], nh: [0, 0], ny: [0, 0], up: [0, 0], swing: g.swing ?? .9, bend: g.bend ?? .1, wide: g.wide ?? .02, stride: g.stride ?? 1, foot: g.foot ?? 1, toe: g.toe ?? .1, sway: g.sway ?? .9, armL: arm(), armR: arm(), limp: seed % 1, high: 0, fall: 0,
        stance: look.stance || 'loose', act: null, base: 'idle', actT: 0, prop: look.hold || '', o: blank(), body: null, hp: opts.hp ?? look.hp ?? 100, most: opts.hp ?? look.hp ?? 100, down: false, tough: !!opts.tough, solid: opts.solid !== false, fade: 1, vx: 0, vz: 0, way: null, gaze: null, hidden: false, freed: false, mind: null, on: null, warm: false, lod: 0, d2: 0, hostile: false, indoors: opts.indoors ?? G.me.inside, floor: opts.floor || (opts.y !== undefined ? () => opts.y : null), ox: 0, oz: 0, oup: 0 });
      this.face_ = still(); this.eyes = null; this.eyeT = 0;
      this.place(opts.spot || G.there(G.me.x + sin(G.me.yaw) * 3, G.me.z - cos(G.me.yaw) * 3), opts.yaw || 0);
      if (opts.walk) this.to(opts.walk, opts);
      if (opts.play) this.play(opts.play);
    }
    get spot() { return G.there(this.x, this.z); }
    get yaw() { return this.h; }
    get speed() { return this.v; }
    get busy() { return !!this.way || !!this.act; }
    get height() { const F = this.F, tall = F?.height || 1.75; return (tall + (this.def.kid && F ? this.def.kid * (tall - F.joints[13]) : 0)) * this.size; }
    ground(x, z) { return this.floor ? this.floor(x, z) : this.indoors && G.host.inside.on ? G.host.inside.stage.world.pavementY(x, z) : G.ground(x, z); }
    place(spot, yaw = 0) {
      const p = G.here(spot); this.x = p.x; this.z = p.z; this.h = ang(yaw + p.turn); this.y = this.ground(p.x, p.z); this.v = this.gv = this.vx = this.vz = 0; this.warm = false; this.stopWay(false); if (this.body) { release(this.body); this.body = null; this.high = this.fall = 0; } return this;
    }
    to(spot, { speed = 1.45, stop = .3, face = null, through = false } = {}) {
      this.stopWay(false); if (this.freed) return Promise.resolve(false);
      return new Promise(done => { const p = G.here(spot); this.way = { spot, speed, stop, face, through, done, t: 0, stuck: 0, points: null, i: 0, best: hypot(p.x - this.x, p.z - this.z), plan: false }; });
    }
    stopWay(ok) { const w = this.way; if (w) { this.way = null; w.done(ok); if (ok && w.face !== null) this.face(w.face); } }
    halt() { this.stopWay(false); return this; }
    face(at) { this.faceTo = at === G.me || at === 'you' ? 'you' : typeof at === 'number' ? { h: at } : at; return this; }
    watch(at) { this.gaze = at || null; return this; }
    play(name = 'idle', { then, hold = 0 } = {}) {
      if (HELD[name] && !this.prop) W?.want(this.def, HELD[name]);
      if (!ACTS[name] && name !== 'fall') name = 'idle';
      this.actDone?.(false); this.actDone = null;
      if (name === 'fall') { this.knock(sin(this.h + PI), -cos(this.h + PI), 3); return G.wait(3.4).then(() => true); }
      if (LOOPS.has(name)) { this.base = name; this.act = null; this.actT = 0; if (name !== 'sit' && name !== 'ride' && name !== 'steer') this.sitTo = 0; return Promise.resolve(true); }
      this.act = name; this.actT = 0; return new Promise(done => { this.actDone = ok => { if (then && ok) this.play(then); done(ok); }; });
    }
    hold(prop) { this.prop = prop || ''; W?.want(this.def, this.prop); return this; }
    say(on = true) { return this.play(on ? 'talk' : 'idle'); }
    set onDown(fn) { this.on = fn; }
    get onDown() { return fn => { this.on = fn; return this; }; }
    knock(dx, dz, push = 4, { side = 0, off = 0, light = true } = {}) {
      if (this.body || this.freed || !this.B) return false; if (this.mount_) this.mount_.throwOff?.();
      const l = hypot(dx, dz) || 1, fx = dx / l, fz = dz / l; if (!this.warm) { feet(this, this.B, (x, z) => this.ground(x, z)); this.warm = true; }
      this.stopWay(false); this.actDone?.(false); this.actDone = null; this.act = null; this.body = launch(this, this.B, { vx: fx * push, vz: fz * push, fx, fz, off, side, light }); this.body.hard = false; this.lie = 0; this.fall = 1; this.r = .6; return true;
    }
    hurtBy(n, dx = 0, dz = 0, { push = 0, by = 'you', floor = false, side = 1, part = '', hand = 0, lift = 0, toss = null } = {}) {
      if (this.freed || this.down) return false; if (this.tough) n = 0;
      this.hp = max(0, this.hp - n); this.hitSide = side; if (part && !this.body) (this.jolt ||= createJolt()).hit({ part, hand, lift, force: .45 + n / 38, ...local(this.h, dx, dz) }); const drop = () => { if (part && by === 'you' && this.body) fling(this.body, dx, dz, toss || knockdown({ part, hand, lift, push })); }; const out = this.hp <= 0 && !this.tough; G.emit('struck', { actor: this, amount: n, by, down: out });
      this.mind?.hit?.(by, n);
      if (out) { this.down = true; this.knock(dx, dz, max(push, 3.6)); drop(); if (this.body) this.body.hold = 1e9; const f = this.on; f?.(this); G.emit('down', { actor: this, by, spot: this.spot }); }
      else if (floor || push > 5) { this.knock(dx, dz, push); drop(); } else if (!this.body) { this.vx += dx * push * .5; this.vz += dz * push * .5; this.play('hurt'); }
      return true;
    }
    revive(hp = this.most) { this.hp = hp; this.down = false; if (this.body) this.body.hold = .1; return this; }
    free() { if (this.freed) return; this.stopWay(false); this.actDone?.(false); this.freed = true; if (this.body) release(this.body); this.body = null; const i = all.indexOf(this); if (i >= 0) all.splice(i, 1); this.mount_ && (this.mount_.rider = null); }
  }

  function route(a, w, gx, gz) {
    const g = G.life?.people?.graph; w.plan = true; if (!g || !g.nodes) return;
    const { X, Z, edges, nodes } = g, spot = n => { const e = edges[nodes[n].e[0]]; if (!e) return null; const i = e.a === n ? e.o : e.o + e.n - 1; return [X[i], Z[i]]; };
    const close = (x, z) => { let b = -1, d = 90 * 90; nodes.forEach((n, i) => { const p = n.e.length && spot(i); if (!p) return; const q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) { d = q; b = i; } }); return b; };
    const s = close(a.x, a.z), t = close(gx, gz); if (s < 0 || t < 0 || s === t) return; const cost = new Map([[s, 0]]), from = new Map(), open = [[0, s]], [tx, tz] = spot(t); let n = 0;
    while (open.length && n++ < 900) {
      let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, m] = open.splice(k, 1)[0]; if (m === t) break;
      for (const i of nodes[m].e) { const e = edges[i], o = e.a === m ? e.b : e.a, c = cost.get(m) + e.len; if (c < (cost.get(o) ?? 1e9)) { cost.set(o, c); from.set(o, [m, e]); const p = spot(o) || [tx, tz]; open.push([c + hypot(p[0] - tx, p[1] - tz), o]); } }
    }
    if (!from.has(t)) return; const pts = []; let m = t; while (m !== s) { const [p, e] = from.get(m), run = []; for (let i = 0; i < e.n; i += 3) run.push([X[e.o + i], Z[e.o + i]]); run.push([X[e.o + e.n - 1], Z[e.o + e.n - 1]]); if (e.a === p) run.reverse(); pts.push(...run); m = p; } pts.reverse();
    let k = 0, d = 1e9; pts.forEach((p, i) => { const q = hypot(p[0] - a.x, p[1] - a.z); if (q < d) { d = q; k = i; } }); w.points = pts.slice(k).map(p => G.there(...p)); w.i = 0;
  }
  function clearTo(a, x, z) { if (a.floor || a.indoors) return true; probe.x = a.x; probe.z = a.z; const w = G.city.world, d = hypot(x - a.x, z - a.z), n = min(60, Math.ceil(d / .35)); for (let i = 0; i < n; i++) { const dx = (x - a.x) / n, dz = (z - a.z) / n, px = probe.x, pz = probe.z; w.moveWalker(probe, dx, dz, .25); if (hypot(probe.x - px - dx, probe.z - pz - dz) > .12) return false; } return true; }
  function slide(a, dx, dz, r = .25) { if (a.indoors && G.state.pinRoom && G.host.inside.on) {
      const h=G.state.pinRoom, [x,z]=h.room(a), p={x,z,y:a.y-h.place.y}, c=cos(h.turn),s=sin(h.turn);
      G.host.inside.on.stage.move(p,dx*c+dz*s,dz*c-dx*s,r);
      const end=G.here(h.at(p.x,p.z)); a.x=end.x; a.z=end.z; return;
    } if (a.floor || a.indoors) { a.x += dx; a.z += dz; return; } const n = max(1, min(60, Math.ceil(hypot(dx, dz) / .3))); for (let i = 0; i < n; i++) { probe.x = a.x; probe.z = a.z; G.city.world.moveWalker(probe, dx / n, dz / n, r); if (G.city.world.submerged?.(probe.x, probe.z) && !G.city.world.submerged(a.x, a.z)) return; a.x = probe.x; a.z = probe.z; } }

  function wish(a, dt) {
    let wx = 0, wz = 0, want = null; const w = a.way;
    if (w) {
      w.t += dt; const g = G.here(w.spot), d = hypot(g.x - a.x, g.z - a.z); let gx = g.x, gz = g.z;
      if (d < w.stop) { a.stopWay(true); }
      else {
        if (!w.plan && w.t > .02 && d > 4 && (d > 45 || !clearTo(a, gx, gz))) route(a, w, gx, gz);
        if (w.points) { while (w.i < w.points.length) { const p = G.here(w.points[w.i]); if (hypot(p.x - a.x, p.z - a.z) < 1.3) w.i++; else { gx = p.x; gz = p.z; break; } } if (w.i >= w.points.length || w.i % 4 === 0 && d < 40 && clearTo(a, g.x, g.z)) { w.points = null; gx = g.x; gz = g.z; } }
        const dx = gx - a.x, dz = gz - a.z, l = hypot(dx, dz) || 1, ease = min(1, (d - w.stop + .25) * (w.speed > 2.4 ? .55 : 1.1)), s = w.speed * max(.3, ease); wx = dx / l * s; wz = dz / l * s;
        if (w.side > 0) { w.side -= dt; const c = cos(w.turn), n = sin(w.turn), x = wx; wx = x * c - wz * n; wz = x * n + wz * c; }
        if (d < w.best - .3) { w.best = d; w.stuck = 0; } else if (w.points && a.v > w.speed * .5) w.stuck = max(0, w.stuck - dt); else w.stuck += dt;
        if (w.stuck > 1.2 && !(w.side > 0)) { w.side = .9; w.turn = (w.turn || 0) > 0 ? -1.3 : 1.3; w.plan = w.stuck > 3 ? false : w.plan; }
        if (w.stuck > 9 || w.t > 20 + d / max(.5, w.speed) * 3 + 60) { if (!seen(a) && !seenAt(g.x, g.z)) { a.x = g.x; a.z = g.z; a.warm = false; a.stopWay(true); } else a.stopWay(false); }
      }
    } else if (a.steer_) { const m = a.steer_; wx = m[0]; wz = m[1]; want = m[2]; }
    a.wx = wx; a.wz = wz; a.want = want;
  }
  function walk(a, dt) {
    wish(a, dt); let { wx, wz, want } = a;
    if (a.act === 'hurt' || a.act === 'hot' || a.act === 'dizzy') { wx *= .1; wz *= .1; }
    const go = hypot(wx, wz) > .2; haste(a, wx, wz, dt, want !== null || a.mind ? null : a.h, a.mind ? 12 : 6);
    const v = hypot(a.vx, a.vz), ox = a.x, oz = a.z;
    if (v > .01) slide(a, a.vx * dt, a.vz * dt);
    if (want === null && (go || v > .3)) want = go ? atan2(wx, -wz) : atan2(a.vx, -a.vz);
    if (want === null && a.faceTo) { if (a.faceTo === 'you') want = atan2(G.me.x - a.x, -(G.me.z - a.z)); else if (a.faceTo.h !== undefined) want = a.faceTo.h; else { const p = a.faceTo.x !== undefined && a.faceTo.k ? G.here(a.faceTo) : a.faceTo; want = atan2(p.x - a.x, -(p.z - a.z)); } }
    steer(a, want === null || v < .1 && !a.mind && abs(ang(want - a.h)) < .1 ? a.h : want, dt, a.mind ? 1.6 : go ? .9 : .5);
    const k = min(1, dt * 20), t = dt || 1; a.pushX = (a.pushX || 0) + ((a.shoveX || 0) / t - (a.pushX || 0)) * k; a.pushZ = (a.pushZ || 0) + ((a.shoveZ || 0) / t - (a.pushZ || 0)) * k; a.shoveX = a.shoveZ = 0;
    a.mx = (a.x - ox) / t + a.pushX; a.mz = (a.z - oz) / t + a.pushZ; a.v = hypot(a.mx, a.mz);
  }
  const eye = new T.Vector3(), seenAt = (x, z) => { eye.set(x, G.camera.position.y, z).sub(G.camera.position); const d = hypot(eye.x, eye.z); if (d > 120) return false; const e = G.camera.matrixWorld.elements; return (eye.x * -e[8] + eye.z * -e[10]) > -.2 * d; }, seen = a => seenAt(a.x, a.z);

  let sayT = 0, who = '', speaker = null, box = null; const eyeAt = { x: 0, y: 0, z: 0 };
  function listen(dt) {
    if ((sayT -= dt) > 0) return; sayT = .1; box ||= document.getElementById('g-say'); who = box && !box.hidden && box.firstChild?.classList?.contains('talk') ? box.dataset.who || '' : ''; speaker = null; if (!who) return;
    let best = 1e9; for (const a of all) if (!a.hidden && !a.down && a.d2 < 900 && (a.who === who || a.def.key === who) && a.d2 < best) { best = a.d2; speaker = a; } if (speaker || G.busy !== 'cut' || who === 'mack') return;
    const c = G.camera.position, e = G.camera.matrixWorld.elements; best = .8; for (const a of all) if (!a.hidden && !a.down && a.d2 < 120 && !(a.who in PARTS)) { const dx = a.x - c.x, dz = a.z - c.z, l = hypot(dx, dz) || 1, k = (dx * -e[8] + dz * -e[10]) / l; if (k > best) { best = k; speaker = a; } }
  }
  const PARTS = { mack: 1, fitzy: 1, dot: 1, prof: 1, duggan: 1, chip: 1 };
  function focus(a, dt) {
    if ((a.eyeT -= dt) < 0) { a.eyeT = .4 + a.limp * .3; let to = null, d = a === speaker || a.base === 'talk' ? 25 : 16; if (speaker && speaker !== a && (speaker.x - a.x) ** 2 + (speaker.z - a.z) ** 2 < 49) to = speaker; else { for (const b of all) if (b !== a && !b.hidden && !b.down && !b.mount_) { const q = (b.x - a.x) ** 2 + (b.z - a.z) ** 2; if (q < d && abs(ang(atan2(b.x - a.x, -(b.z - a.z)) - a.h)) < 1.2) { d = q; to = b; } } if (!G.busy && !G.me.car && (G.me.x - a.x) ** 2 + (G.me.z - a.z) ** 2 < d) to = G.me; } a.eyes = to; }
    const t = a.gaze && a.gaze !== 'you' ? a.gaze.k ? G.here(a.gaze) : a.gaze : a.gaze || a.faceTo === 'you' ? G.me : a.eyes; if (!t || t.x === undefined) return null;
    eyeAt.x = t.x; eyeAt.z = t.z; eyeAt.y = t === G.me ? G.state.y !== undefined ? G.camera.position.y : a.y + 1.6 : (t.y || a.y) + (t.height ? t.height * .93 : 1.5); return eyeAt;
  }
  function act(a, dt) {
    const o = a.o, acts = ACTS; reset(o); a.t += dt; a.actT += dt; const was = a.sitTo; if (a.base !== 'sit' && a.base !== 'ride' && a.base !== 'steer') a.sitTo = 0;
    if (a.v < .6 || a.act || LOOPS.has(a.base) && a.base !== 'idle' && a.base !== 'talk') acts[a.base]?.(o, a, a.actT);
    else if (a.def.carry) ACTS.idle({ ...o, dx: 0 }, a, a.actT);
    if (a.act) { const sitting = a.sitTo; if (acts[a.act](o, a, a.actT) === false) { const d = a.actDone; a.act = null; a.actDone = null; a.actT = 0; d?.(true); } if (sitting) { o.F[1] = o.F[4] = .4; o.dz = 0; } }
    if (a.gaze || a.faceTo === 'you') { const g = a.gaze && a.gaze !== 'you' && a.gaze !== G.me ? a.gaze.k ? G.here(a.gaze) : a.gaze : G.me, d = ang(atan2(g.x - a.x, -(g.z - a.z)) - a.h); if (abs(d) < 1.9) o.look -= max(-1.1, min(1.1, d)) * .85; }
    else if (a.eyes && a.v < .5 && !a.act && !a.sitTo && !a.mind && a.d2 < 400) { const d = ang(atan2(a.eyes.x - a.x, -(a.eyes.z - a.z)) - a.h); if (abs(d) < 1.5) o.look = o.look * .5 - max(-.8, min(.8, d)) * .7; }
    const q = 1 - exp(-dt * o.rate), slow = 1 - exp(-dt * min(9, o.rate));
    for (const [t, s] of [[a.armL, o.L], [a.armR, o.R]]) { const H = a.B.hipY / .92; if (t.k < .03 && s[0] > .1) { t.x = .2; t.y = -.36; t.z = -.1; } t.k += (s[0] - t.k) * q; if (s[0] > .02) { t.x += (s[1] * H - t.x) * q; t.y += (s[2] * H - t.y) * q; t.z += (s[3] * H - t.z) * q; t.out += (s[4] - t.out) * q; } }
    a.look += (o.look - a.look) * slow; a.nod += (o.nod - a.nod) * q; a.chest += (o.chest - a.chest) * q; a.crouch += ((a.ducking ? .46 : o.crouch) - a.crouch) * q; a.lean += (o.lean + a.leanTo - a.lean) * q; a.ox += (o.dx - a.ox) * q; a.oz += (o.dz - a.oz) * q; a.oup = o.up; a.sit += (a.sitTo - a.sit) * (1 - exp(-dt * (a.base === 'sit' ? 6 : 30)));
  }

  function bodily(a, dt) {
    const T_ = a.body, was = T_.phase; if (a.down) T_.hold = 1e9; T_.hard = false; env.floor = a.floorAt ||= (x, z) => a.ground(x, z); env.free = !!(a.floor || a.indoors);
    const ph = fall(T_, a, a.B, dt, env); a.v = 0; a.wh = 0; if (ph === AIR) { a.lie = 0; return; }
    if (ph === LIE) { a.lie += dt; if (a.lie > T_.hold && !(env.car.on && abs(env.car.v) > 1 && hypot(a.x - env.car.mx, a.z - env.car.mz) < 4)) getUp(T_, a, a.B, env, 1.35 + a.limp * .3); if (env.car.on) { const dx = a.x - env.car.mx, dz = a.z - env.car.mz, f = dx * env.car.fx + dz * env.car.fz, l = dx * -env.car.fz + dz * env.car.fx; if (abs(f) < env.car.hl + .3 && abs(l) < env.car.hw + .3 && abs(env.car.v) > .2) { const s = (l >= 0 ? 1 : -1) * 1.4 * dt; shove(T_, -env.car.fz * s, env.car.fx * s, env); } } }
    if (was === LIE && T_.phase === RISE) { a.x = T_.sx; a.z = T_.sz; a.h = T_.h; a.y = a.ground(a.x, a.z); a.ph = 0; a.gv = a.v = 0; a.still = a.held = 1; feet(a, a.B, a.floorAt); a.look = a.nod = a.chest = a.armL.k = a.armR.k = a.ox = a.oz = 0; }
    if (ph === DONE) { release(T_); a.body = null; a.fall = a.high = a.crouch = 0; a.r = a.girth; a.warm = true; a.still = a.held = 1; a.up[0] = a.up[1] = 0; a.vx = a.vz = 0; a.mind?.up?.(); if (!a.mind && !a.act) a.play('dizzy'); }
  }

  function update(dt) {
    if (!all.length && !D) return; if (!D) { ready(); return; }
    used.fill(0); W.clear(); order.length = shown.length = 0; const cam = G.camera.position, data = D.data, first = D.first;
    for (const a of [...all]) {
      if (a.down && !a.body && a.B) a.knock(sin(a.h), -cos(a.h), .8);
      if (a.body) { bodily(a, dt); if (a.move) a.move.k = 0; } else if (!a.mount_) walk(a, dt);
      if (!a.body) {
        if (!a.mount_) { const g = a.ground(a.x, a.z); a.y = a.warm ? a.y + (g - a.y) * (1 - exp(-dt * 12)) : g; }
        const F = a.floorAt ||= (x, z) => a.ground(x, z); if (!a.warm) { a.warm = true; a.v = 0; feet(a, a.B, F); a.still = 1; a.held = 1; }
        if (!a.mount_) step(a, a.B, dt, a.mx || 0, a.mz || 0, F); act(a, dt); a.jolt?.step(dt); moving(a, dt);
      }
      a.d2 = (a.x - cam.x) ** 2 + (a.z - cam.z) ** 2 + (a.y + 1 - cam.y) ** 2; if (!a.hidden && !(a.mount_ && !a.mount_.k.mesh) && a.indoors === !!G.me.inside && a.d2 < 260 * 260) order.push(a);
    }
    listen(dt); { const me = G.host.walker?.body; if (me) live(me, me.face_ ||= still(), dt, who === 'mack' && !speaker, null, G.mods.sound?.mouth?.()); } order.sort((a, b) => a.d2 - b.d2); const n0 = mobile ? 81 : 260, n1 = mobile ? 700 : 2200;
    for (const a of order) {
      let l = a.d2 < n0 ? 0 : a.d2 < n1 ? 1 : 2; while (l < 3 && used[l] >= rows[l]) l++; if (l > 2) continue;
      const row = first[l] + used[l]++, o = row * ROW, F = a.F; a.row = row; shown.push(a);
      if (a.body) write(a.body, a, a.B, data, o + HEAD_TEXELS * 4); else drawPose(a, data, o + HEAD_TEXELS * 4);
    }
    self_.guard?.settle(dt, redraw);
    for (const a of shown) {
      const row = a.row, o = row * ROW, F = a.F;
      if (a.placement) a.placement(data, o + HEAD_TEXELS * 4);
      data[o + KID.at] = a.def.kid || 0; data[o + KID.y] = F.joints[13]; data[o + KID.vest] = a.def.wear === 'volunteer' || a.def.wear === 'fitzyVolunteer' ? F.joints[16] : 0;
      const neo = !!a.rig && !!rigs[a.rig] && a.fade > .3 && rigs[a.rig].add(a, data, o + HEAD_TEXELS * 4, dt);
      data[o] = a.x; data[o + 1] = a.y; data[o + 2] = a.z; data[o + 3] = a.size; data[o + 4] = neo || own && a.own !== undefined && own.add(a.own, row) ? D.blank : a.fig; data[o + 5] = a.top; data[o + 6] = a.low; data[o + 7] = a.hair;
      data[o + 8] = a.fade; data[o + 9] = a.top ? F.lum[0] : 0; data[o + 10] = a.low ? F.lum[1] : 0; data[o + 11] = a.hair ? F.lum[2] : 0; data[o + 12] = F.joints[39]; data[o + 13] = F.joints[41] - .06; data[o + 14] = F.joints[51]; data[o + 15] = a.fall;
      const near = a.d2 < (mobile ? 196 : 400); if (near) live(a, a.face_, dt, a === speaker || a.mouthing || !who && a.base === 'talk' && !a.act, focus(a, dt), a === speaker ? G.mods.sound?.mouth?.() : null);
      data[o + JAW.at] = near ? a.face_.open : 0;
      if (neo) W.hold(a.def, a.prop === 'bag' ? '' : a.prop || HELD[a.act || a.base], row), OVER.has(a.def.wear) && W.show(a.def, '', row);
      else if (a.fade > .3) { W.show(a.def, a.prop || HELD[a.act || a.base], row, a.face_); if (!a.prop && HELD[a.act || a.base] === 'fists') tuck(a, data, o + HEAD_TEXELS * 4); };
    }
    for (let l = 0; l < 3; l++) for (let r = first[l] + used[l]; r < first[l] + rows[l]; r++) data[r * ROW + 3] = 0;
    D.flush(used); W.flush(); own?.flush(); for (const f of Object.values(rigs)) f?.flush(); D.group.visible = order.length > 0;
  }
  function tuck(a, data, o) {
    const J = a.B.J, k = W.measure(a.fig).tuck; for (const b of [7, 10]) { const at = (n, j) => { const i = o + n * 8, qx = data[i], qy = data[i + 1], qz = data[i + 2], qw = data[i + 3], x = J[j * 3], y = J[j * 3 + 1], z = J[j * 3 + 2], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x); return [x + qw * tx + qy * tz - qz * ty + data[i + 4], y + qw * ty + qz * tx - qx * tz + data[i + 5], z + qw * tz + qx * ty - qy * tx + data[i + 6]]; };
      const w = at(b, b), e = at(b - 1, b - 1), l = hypot(w[0] - e[0], w[1] - e[1], w[2] - e[2]) || 1; for (let i = 0; i < 3; i++) data[o + b * 8 + 4 + i] -= (w[i] - e[i]) / l * k; }
  }
  function redraw(a) { const t = a.dt; a.dt = 0; drawPose(a, D.data, a.row * ROW + HEAD_TEXELS * 4); a.dt = t; }
  function drawPose(a, data, o) {
    const shock = a.jolt?.on && a.sit < .5 ? a.jolt : null; shock?.put(a, 1); const apart = a.yields && a.sit < .5; if (apart) self_.guard.lean(a, 1);
    const q = a.o.F, c = cos(a.h), s = sin(a.h), x = a.x, y = a.y, z = a.z, k = (a.sit > .5 ? 1 : 1 - min(1, a.gv * 1.2)) * (1 - (a.move?.k || 0));
    a.F_ ||= [0, 0, 0, 0, 0, 0]; const bx = a.fx.slice(), bz = a.fz.slice(), by = a.fy.slice();
    for (let i = 0; i < 6; i++) a.F_[i] = q[i] * (a.sit > .5 ? 1 : k);
    for (let i = 0; i < 2; i++) { const f = i * 3, sx = a.F_[f], fw = a.F_[f + 1]; if (a.sit > .5) { const w = (i ? 1 : -1) * a.B.half * a.foot * 1.1 + sx; a.fx[i] = x + (c * w + s * fw) * a.size; a.fz[i] = z + (s * w - c * fw) * a.size; a.fh[i] = a.h + (i ? 1 : -1) * (a.mount_ ? .62 : a.toe); a.up[i] = 0; a.fy[i] = (a.mount_ ? y : a.floorAt(a.fx[i], a.fz[i])) + a.F_[f + 2]; } else { a.fx[i] += c * sx + s * fw; a.fz[i] += s * sx - c * fw; a.fy[i] += a.F_[f + 2]; } }
    a.x += (c * a.ox + s * a.oz) * k; a.z += (s * a.ox - c * a.oz) * k; if (a.oup && a.sit < .5) a.y += a.oup;
    pose(a, a.B, data, o); a.x = x; a.z = z; a.y = y;
    if (a.sit < .5) for (let i = 0; i < 2; i++) { a.fx[i] = bx[i]; a.fz[i] = bz[i]; a.fy[i] = by[i]; }
    const mx = (c * a.ox + s * a.oz) * k, mz = (s * a.ox - c * a.oz) * k; for (let b = 0; b < 19; b++) { data[o + b * 8 + 4] += mx / a.size; data[o + b * 8 + 5] += (a.sit < .5 ? a.oup || 0 : 0) / a.size; data[o + b * 8 + 6] += mz / a.size; }
    shock?.put(a, -1); if (apart) self_.guard.lean(a, -1);
  }
  G.on('home', ({ move, turn }) => {
    for (const a of all) { [a.x, a.z] = move(a.x, a.z); a.h = ang(a.h + turn); a.vx = a.vz = 0; if (a.body) { release(a.body); a.body = null; a.fall = a.high = 0; } a.warm = false; }
  });
  const self_ = {
    all, ready, get D() { return D; }, get W() { return W; }, get fitzy() { return rigs.fitzy; }, get rigs() { return rigs; }, rig(who) { rigged(who); return coming[who]; }, update, clearTo: (a, x, z) => clearTo(a, x, z), slide, seen, wish, Actor,
    spawn(who, opts = {}) { const a = new Actor(who, opts); all.push(a); if (D) dress(a); else ready(); return a; },
    hit(x, z, r) { for (const a of all) if (a.solid && !a.body && !a.hidden && !a.mount_ && a.indoors === !!G.me.inside) { const q = r + a.r; if ((a.x - x) ** 2 + (a.z - z) ** 2 < q * q) return a; } return null; },
  };
  return self_;
}

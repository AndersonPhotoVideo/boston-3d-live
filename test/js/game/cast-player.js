import { ACTS, blank, reset } from './cast-acts.js';
import { createBoxer, GRABS } from './cast-boxer.js';
import { STRIKES } from './cast-strikes.js';

const { sin, cos, abs, hypot, min, max, atan2, exp, PI } = Math;
const near = a => { a = (a + PI) % (PI * 2); return (a < 0 ? a + PI * 2 : a) - PI; };
const MOVES = [['jab', .15, 22, 1.6], ['punch', .22, 24, 2.2], ['hook', .36, 36, 6]];

export function createPlayer(G, people, beasts, fight) {
  const { T, state, camera, scene } = G, body = { t: 0, actT: 0, seed: 1.3, stance: 'loose', hitSide: 1, prop: '' }, o = blank(), dir = new T.Vector3(), from = new T.Vector3();
  let act = null, landed = true, combo = 0, idle = 9, cool = 0, sip = 0, turn = 0, target = null, hands = null, throwT = 9, ready = 0, off = false, asked = false;

  const UP = new T.Vector3(0, 1, 0); let over = 0;
  const can = n => !!STRIKES[n] && !!G.host.walker.can?.(STRIKES[n].clip), boxer = createBoxer({ has: can }); let move = null, hitN = 0, clock = 0, queued = -1, open = -1, slip = null, drive = null, rush = null;
  const wide = () => G.host.walker.mix > .5 && can('lead'), hero = () => G.host.walker.hero?.S;
  const walking = () => !off && !G.me.car && !state.fly && !state.overview && !G.paused && !document.body.classList.contains('armed') && !/\b(bars|titled|menu|choosing)\b/.test(document.documentElement.className) && !api.locked;
  const reach = () => 1.95;
  function aimed(range = reach(), wide = 1) {
    const h = state.yaw; let best = null, score = 9;
    const see = (a, r = .3) => { const dx = a.x - G.me.x, dz = a.z - G.me.z, d = hypot(dx, dz); if (d > range + r) return; const off = abs(near(atan2(dx, -dz) - h)); if (off > (d < .9 ? 1.4 : .85) * wide) return; const s = d / range + off + (a.mind || a.angry ? -.6 : 0); if (s < score) { score = s; best = a; } };
    for (const a of people.all) if (!a.body && !a.hidden && a.indoors === !!G.me.inside && a.solid) see(a); for (const b of beasts?.all || []) if (!b.down && !b.hidden && b !== G.mods.cast?.ride?.on) see(b, b.r); if (best) return best;
    const p = G.life?.people; if (p?.pedHit && !G.me.inside) for (let i = 0; i < 7; i++) for (const w of [0, .3, -.3]) { const d = .4 + i * range / 7, a = p.pedHit(G.me.x + sin(h + w) * d, G.me.z - cos(h + w) * d, .22); if (a) return a; } return null;
  }
  function begin(name, who, from = 0) {
    halt();    move = STRIKES[name]; act = name; body.actT = from; hitN = 0; landed = !move.hits.length; target = who || null; queued = -1; build(); fight.sound('whoosh', G.me, { vol: .5 });
    const first = move.hits[0]?.[0] ?? move.len, start = move.apex ?? from, grab = GRABS.has(name) && target?.kind === 'person', dx = target ? target.x - G.me.x : 0, dz = target ? target.z - G.me.z : 0, d = hypot(dx, dz), face = target && d > .05 ? atan2(dx, -dz) : state.yaw, [gf, gr] = move.go, m = move, foe = target, span = max(.06, first - max(from, start < first ? start : from));
    const own = drive = () => {
      const t = body.actT, next = m.hits.find(h => h[0] > t)?.[0], r = gr / m.len, w = foe ? null : state.wish; let f = gf / m.len;
      if (foe && next !== undefined && t >= first - span && (next === first || !grab && !foe.body && !foe.down && !foe.freed)) { const x = foe.x - G.me.x, z = foe.z - G.me.z, left = max(.05, next - t), far = hypot(x, z) - m.gap; f += max(-3, min(foe.near_ && far < .6 ? .3 : 6, far / left - f)); if (far > -.2) own.face = atan2(x, -z); }
      return [sin(own.face) * f + cos(own.face) * r + (w ? w.x * .45 : 0), -cos(own.face) * f + sin(own.face) * r + (w ? w.z * .45 : 0)];
    }; drive.face = face; state.burst = drive;
    if (target?.mind && (grab || move.apex !== undefined)) target.mind.grabbed = grab; if (grab && target.mind && move.apex === undefined) { target.mind.hold(first + .3); target.play('dizzy'); }
    fight.safe = grab || move.apex !== undefined; idle = 0;
  }
  function finish() { if (state.burst === drive) state.burst = null; drive = null; move = null; act = null; fight.safe = false; }
  function chase() {
    let best = null, score = 1e9; for (const a of fight.enemies) { if (a.body || a.hidden || a.indoors !== !!G.me.inside || abs(a.y - G.me.y) > 1.4) continue; const dx = a.x - G.me.x, dz = a.z - G.me.z, d = hypot(dx, dz), s = d + abs(near(atan2(dx, -dz) - state.yaw)) * .6; if (d < 5.2 && s < score) { score = s; best = a; } } return best;
  }
  function dash(a) {
    if (move) finish(); const run = () => { const dx = a.x - G.me.x, dz = a.z - G.me.z, d = hypot(dx, dz) || 1, v = min(5.6, 2.6 + d * 1.4); run.face = atan2(dx, -dz); return [dx / d * v, dz / d * v]; }; run.face = atan2(a.x - G.me.x, G.me.z - a.z); rush = { a, run, end: clock + 1.15 }; state.burst = run; idle = 0;
  }
  function halt() { if (rush && state.burst === rush.run) state.burst = null; rush = null; }
  function strike() {
    if (rush || move && body.actT < move.free) { queued = clock + .5; return true; }
    let who = aimed(2.5); if (!who?.mind && !rush) { const far = chase(); if (far) { dash(far); return true; } }
    const person = who?.kind === 'person', name = boxer.next({ late: idle > 1.15, weak: person && who.hp <= 44 && !who.tough, open: clock < open && !!who, grab: person && !who.tough && (who.size || 1) < 1.2 }); if (!name) return false;
    open = -1; begin(name, who); return true;
  }
  fight.onWind = (mind, kind, eta) => {
    const a = mind.a, S = hero(); if (!wide() || !walking() || slip || S?.busy > 0) return false; const left = move ? move.free - body.actT : 0;
    const name = boxer.dodge(kind, { clock, busy: left > eta * .6, near: hypot(a.x - G.me.x, a.z - G.me.z) < 2.4, grab: !a.tough && a.size < 1.2, crowd: fight.minds.size }); if (!name) return false;
    const m = STRIKES[name]; slip = { name, a, mind, at: clock + max(0, eta - m.apex), from: max(0, m.apex - eta) }; return true;
  };
  function blow() {
    const h = move.hits[hitN++], last = hitN >= move.hits.length, a = target && !target.freed && !target.down ? target : aimed(); landed = last; if (!a) return; const dx = a.x - G.me.x, dz = a.z - G.me.z, d = hypot(dx, dz) || 1; if (d > max(reach(), move.gap + .7) + (a.r || .3)) return;
    const [, n, push, part, side] = h, ux = dx / d, uz = dz / d, tall = a.height || 1.75, beast = a.kind === 'beast', floor = last && move.floor && a.kind === 'person', y = (a.y ?? G.me.y) + tall * (beast ? .6 : part === 'head' ? .9 : part === 'body' ? .62 : .2), big = floor || push > 3.5;
    fight.wallop(a, n, ux, uz, { push: a.kind ? push : max(2, push), floor, side: -side, hand: side, part, lift: move.lift && last ? move.lift : 0, toss: floor ? move.toss : null, by: 'you' });
    if (!last && a.mind && !a.down && !a.body) a.mind.hold(move.hits[hitN][0] - h[0] + .35);
    fight.pow(a.x - ux * .2, y, a.z - uz * .2, big ? 1.5 : 1); fight.sound(big ? 'punchbig' : 'punch', G.me); fight.shake = min(1, fight.shake + (big ? .3 : .14)); if (floor && !G.reduced) G.hitstop?.stop?.start(.45, 1, side); navigator.vibrate?.(big ? 40 : 18); G.life?.people?.bang?.(a.x, a.z);
  }
  function punch() {
    if (walking() && wide() && (!act || move)) return strike();
    if (!walking() || act && body.actT < MOVES[combo][1] + .1) return false;
    combo = idle < .75 ? (combo + 1) % 3 : 0; idle = 0; act = MOVES[combo][0]; body.actT = 0; landed = false; target = aimed(); fight.sound('whoosh', G.me, { vol: .5 }); build(); return true;
  }
  function land() {
    landed = true; const m = MOVES[combo], a = aimed() || target; if (!a) return; const dx = a.x - G.me.x, dz = a.z - G.me.z, d = hypot(dx, dz) || 1; if (d > reach() + (a.r || .3) + .3) return;
    const ux = dx / d, uz = dz / d, y = (a.y ?? G.me.y) + (a.kind === 'beast' ? a.height * .6 : 1.45 * (a.size || 1)); fight.wallop(a, m[2], ux, uz, { push: a.kind ? m[3] : 2 + combo * .8, floor: combo === 2 && a.kind === 'person', side: combo === 1 ? 1 : -1, by: 'you' });
    const up = G.me.y + 1.38, l = hypot(d, y - up) || 1, touch = a.kind === 'person' ? people.hull?.ray(a, G.me.x, up, G.me.z, dx / l, (y - up) / l, dz / l, .04) : null; fight.pow(touch ? touch.x : a.x - ux * .22, touch ? touch.y : y, touch ? touch.z : a.z - uz * .22, combo === 2 ? 1.6 : 1); fight.sound(combo === 2 ? 'punchbig' : 'punch', G.me); fight.shake = min(1, fight.shake + .14 + combo * .08); navigator.vibrate?.(combo === 2 ? 40 : 18); G.life?.people?.bang?.(a.x, a.z);
  }
  function toss() {
    if (!walking() || cool > 0 || move && body.actT < move.free) return false; if (move) finish(); cool = 1.1; act = 'throw'; body.actT = 0; throwT = 0; landed = true; build();
    G.after(.27, () => { camera.getWorldDirection(dir); const third = G.host.walker.mix > .5, h = state.yaw, y = G.me.y + 1.55; if (third) from.set(G.me.x + sin(h) * .5 + cos(h) * .24, y + .1, G.me.z - cos(h) * .5 + sin(h) * .24); else from.copy(camera.position).addScaledVector(dir, .55).add(new T.Vector3(cos(h) * .16, -.08, sin(h) * .16)); const far = camera.position.clone().addScaledVector(dir, third ? 14 : 11), t = aimed(16, .24); if (t) { far.set(t.x + (t.mx || 0) * .4, (t.y ?? G.me.y) + (t.height || 1.7) * .78, t.z + (t.mz || 0) * .4); } const d = far.sub(from), l = d.length(); d.normalize(); if (t) d.y += l * .5 * 9.8 / 225 - .113; fight.toss(from, d, 15); });
    return true;
  }

  let blown = true, joint = null, lit = null;
  function roll() { if (joint) return joint; joint = new T.Group(); const paper = new T.Mesh(new T.CylinderGeometry(.0052, .0034, .078, 8), new T.MeshStandardMaterial({ color: '#f4eedd', roughness: .9 })), ash = new T.Mesh(new T.CylinderGeometry(.0044, .0054, .009, 8), new T.MeshBasicMaterial({ color: '#ff6a2a' })); ash.position.y = .042; joint.add(paper, ash); G.light.wire?.(joint); return joint; }
  function smoke() { if (off || G.me.car || act && act !== 'puff') return false; act = 'puff'; body.actT = 0; landed = true; blown = false; target = null; build(); return true; }
  function held() { if (!hands || hands.userData.joint) return; const j = roll().clone(); j.position.set(-.046, .034, -.052); j.rotation.set(-1.25, 0, .5); hands.userData.r.add(j); hands.userData.joint = j; G.light.wire?.(j); }
  function lips() { const on = act === 'puff' && G.host.walker.mix > .5 && !G.me.car && body.actT < 1.15; if (!on) { if (lit) { lit.removeFromParent(); lit = null; } return; } if (!lit) { lit = roll().clone(); scene.add(lit); } const h = state.yaw, k = min(1, body.actT / .35); lit.position.set(G.me.x + sin(h) * .185 + cos(h) * .012, G.me.y + 1.1 + .44 * k, G.me.z - cos(h) * .185 + sin(h) * .012); lit.rotation.set(0, -h, 0); lit.rotateX(-1.4); }
  function build() {
    if (hands || asked || G.host.walker.mix > .5) return; asked = true; G.host.guns.hands().then(raise, () => { asked = false; });
  }
  function raise(kit) {
    const side = s => { const g = new T.Group(), m = kit.pack('fist_r', 'fist_r_arm'); m.position.z = .06; m.scale.x = s; g.add(m); return g; }; hands = new T.Group(); hands.name = 'Fists'; const l = side(-1), r = side(1); hands.add(l, r); hands.userData = { l, r, indoors: true }; const cup = new T.Group(); for (const [g, c, y] of [[new T.CylinderGeometry(.041, .031, .108, 18), '#f3ede0', 0], [new T.CylinderGeometry(.0418, .0368, .05, 18), '#e2632a', .004], [new T.CylinderGeometry(.041, .043, .012, 18), '#26221f', .058]]) cup.add(new T.Mesh(g.translate(0, y, 0), new T.MeshStandardMaterial({ color: c, roughness: .7 }))); cup.position.set(-.052, .020, -.022); cup.rotation.z = .58; r.add(cup); hands.userData.cup = cup; scene.add(hands); G.light.wire?.(cup);
  }
  const P1 = { jab: [[0, .0, 0, 0], [.07, 0, .02, .05], [.15, .13, .10, -.36], [.21, .13, .10, -.36], [.42, 0, 0, 0]], punch: [[0, 0, 0, 0], [.12, .06, .0, .10], [.22, -.13, .11, -.40], [.29, -.13, .11, -.40], [.56, 0, 0, 0]], hook: [[0, 0, 0, 0], [.22, .20, -.10, .14], [.35, -.10, .12, -.34], [.47, -.38, .14, -.26], [.85, 0, 0, 0]], throw: [[0, 0, 0, 0], [.17, .08, .16, .16], [.29, -.06, .18, -.34], [.6, 0, -.3, 0]], puff: [[0, 0, -.12, 0], [.45, -.10, .03, .02], [1.0, -.10, .035, .03], [1.35, .02, -.02, 0], [2.0, .02, -.3, 0]] };
  const track = (rows, t) => { let i = 0; while (i < rows.length - 1 && t > rows[i + 1][0]) i++; const a = rows[i], b = rows[min(rows.length - 1, i + 1)], u = b === a ? 0 : min(1, (t - a[0]) / (b[0] - a[0])), k = u * u * (3 - 2 * u); return [1, 2, 3].map(n => a[n] + (b[n] - a[n]) * k); };
  function first(dt) {
    if (!hands) return; const show = walking() && G.host.walker.mix < .05 && !G.mods.cast.ride?.on, up = show && (act || idle < 1.6 && act !== 'throw' || fight.enemies.some(a => a.d2 < 90)) ? 1 : 0; ready += (up - ready) * (1 - exp(-dt * 12)); hands.visible = show && ready > .02; if (!hands.visible) return;
    const { l, r, cup } = hands.userData, tall = min(1, camera.aspect), w = .11 + .10 * tall, a = act ? track(P1[move ? move.old : act] || P1.jab, body.actT) : [0, 0, 0], bob = sin(G.time * 5) * .005, drop = (1 - ready) * .34; cup.visible = act === 'throw' && body.actT < .27; if (hands.userData.joint) hands.userData.joint.visible = act === 'puff';
    hands.position.copy(camera.position); hands.quaternion.copy(camera.quaternion);
    const L = act === 'jab' ? a : [0, 0, 0], R = act && act !== 'jab' ? a : [0, 0, 0]; l.position.set(-w + L[0], -.215 + bob - drop + L[1], -.40 + L[2]); r.position.set(w + R[0], -.23 - bob - drop + R[1], -.38 + R[2]); l.rotation.set(.45 + L[2] * .9, -.24 - L[0] * .3, .15); r.rotation.set(.45 + R[2] * .9, .24 - R[0] * (act === 'hook' ? 2.2 : .3), -.15);
  }
  const CLIP = { jab: 'jab', punch: 'cross', hook: 'hook', throw: 'throw' }, melee = { play: '', at: 0, id: 0, guard: false }; let tries = 0, acted = null;
  G.host.walker.act = (a, dt) => {
    if (act !== acted || act && body.actT < dt * 1.5) { acted = act; tries++; } melee.play = move ? move.clip : CLIP[act] || ''; melee.at = body.actT * (act === 'hook' ? .78 : 1); melee.id = tries; melee.guard = !act && !rush && (idle < 1.6 || fight.enemies.some(e => !e.mind?.gun && e.d2 < 14)); state.melee = melee; state.posed = !!(api.hold && !act) || act === 'puff';
    reset(o); let on = false; if (api.hold && !act) { ACTS[api.hold]?.(o, body, body.t); on = true; if (state.push) { a.h = state.aimed; a.wh = 0; } } else if (act) { ACTS[move ? move.old : act]?.(o, body, body.actT); on = true; } else if (idle < 1.6) { ACTS.guard(o, body, body.t); on = true; }
    const q = 1 - exp(-dt * (on ? o.rate : 7)); if (act) { const w = target && !target.body ? atan2(target.x - a.x, -(target.z - a.z)) : state.yaw; a.h += near(w - a.h) * (1 - exp(-dt * 18)); }
    for (const [t, s] of [[a.armL, o.L], [a.armR, o.R]]) { if (t.k < .03 && s[0] > .1) { t.x = .2; t.y = -.36; t.z = -.1; } t.k += (s[0] - t.k) * q; if (s[0] > .02) { t.x += (s[1] - t.x) * q; t.y += (s[2] - t.y) * q; t.z += (s[3] - t.z) * q; t.out += (s[4] - t.out) * q; } }
    a.chest += (o.chest - a.chest) * q; a.lean += (o.lean - a.lean) * q; a.crouch += (o.crouch - a.crouch) * q; a.nod += (o.nod - a.nod) * q;
  };

  const busy = e => e.repeat || e.metaKey || e.altKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '');
  addEventListener('keydown', e => { if (busy(e)) return; if (e.code === 'KeyQ') punch(); else if (e.code === 'KeyX') toss(); });
  addEventListener('mousedown', e => { if (e.button === 0 && document.pointerLockElement) punch(); });
  const pad = document.getElementById('gunTouch'), mk = (id, text, fn) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = text; b.style.display = 'none'; b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); const i = id === 'punchBtn' ? 0 : 1; special ? special[i]() : fn(); }; pad?.append(b); return b; };
  const bp = mk('punchBtn', 'Punch', punch), bt = mk('tossBtn', 'Throw', toss); { const css = document.createElement('style'); css.textContent = `#punchBtn{width:74px;height:74px;margin-left:-16px;background:#a3302acc}#tossBtn{background:#6b4226cc}
html.game.touch body #gunTouch #punchBtn{inset-inline-end:calc(var(--side) + 124px);bottom:calc(var(--sb) + 6px);width:78px;height:78px;background:#a92219e6;font:400 19px/1 "G Hub",sans-serif}
html.game.touch body #gunTouch #tossBtn{inset-inline-end:calc(var(--side) + 136px);bottom:calc(var(--sb) + 94px);background:#6b4226e6;font:400 14px/1 "G Hub",sans-serif}
html.game.touch body #gunTouch :is(#punchBtn,#tossBtn):active{background:#fff;color:#17120f}
html:is(.bars,.titled,.menu,.choosing) :is(#punchBtn,#tossBtn){display:none!important}`; document.head.append(css); } let shown = false, special = null;

  const api = {
    punch, toss, smoke, begin, boxer, locked: false, hold: null, body, get act() { return act; }, get move() { return move; }, get fighting() { return idle < 4; }, aimed,
    enable(v) { off = !v; },
    mode(a, fa, b, fb) { special = a ? [fa, fb] : null; bp.textContent = a || 'Punch'; bt.textContent = b || 'Throw'; shown = !!a; bp.style.display = bt.style.display = a ? 'flex' : 'none'; },
    update(dt) {
      body.t += dt; body.actT += dt; idle += dt; cool -= dt; throwT += dt; clock += dt;
      if (move) {
        idle = 0; const S = hero(); if (!walking() || S?.play && !fight.safe) finish();
        else { while (!landed && body.actT >= move.hits[hitN][0]) blow(); if (move.apex !== undefined && !move.hits.length && body.actT > move.apex) open = clock + .9; if (fight.safe && move.apex !== undefined && landed && body.actT > move.apex + .2) fight.safe = false; const again = queued > clock && body.actT >= move.free; if (again) strike(); else if (body.actT > move.len - .05) finish(); }
      }
      if (rush) { const a = rush.a, dx = a.x - G.me.x, dz = a.z - G.me.z, d = hypot(dx, dz), lost = a.body || a.down || a.freed || !walking() || clock > rush.end || state.burst !== rush.run; idle = 0; state.yaw += near(atan2(dx, -dz) - state.yaw) * (1 - exp(-dt * 5)); if (lost) halt(); else if (d < 1.75) { halt(); const n = boxer.next({ weak: a.hp <= 44 && !a.tough, grab: !a.tough && (a.size || 1) < 1.2 }); if (n) begin(n, a); } }
      if (slip) { const q = slip, gone = q.a.down || q.a.freed || q.a.body || q.a.mind !== q.mind || !walking(); if (gone) slip = null; else if (clock >= q.at) { slip = null; if (!move || body.actT >= move.free * .8) begin(q.name, q.a, q.from); else q.mind.dodged = false; } }
      if (act && move) { if (target && !target.body && body.actT < .35) { const w = near(atan2(target.x - G.me.x, -(target.z - G.me.z)) - state.yaw); if (abs(w) < 1.6) state.yaw += w * (1 - exp(-dt * 6)); } }
      else if (act) { if (!landed && body.actT >= MOVES[combo][1]) land(); if (target && !target.body && act !== 'throw' && body.actT < .3) { const w = near(atan2(target.x - G.me.x, -(target.z - G.me.z)) - state.yaw); if (abs(w) < 1.2) state.yaw += w * (1 - exp(-dt * 7)); } const len = { jab: .42, punch: .56, hook: .86, throw: .6, puff: 2 }[act]; if (act === 'puff' && !blown && body.actT > 1.1) { blown = true; const h = state.yaw, deep = G.host.walker.mix > .5 ? 0 : .3; fight.vape({ x: G.me.x + sin(h) * deep, y: G.me.y - (deep ? .06 : 0), z: G.me.z - cos(h) * deep, h, look: 0, height: 1.72 }); } if (body.actT > len) act = null; }
      if (act === 'puff') held(); first(dt); lips(); sip -= dt; if (sip < 0) { sip = .25; const want = special ? true : walking() && (fight.minds.size > 0 || idle < 4 || !!aimed(3)); if (want !== shown) { shown = want; bp.style.display = bt.style.display = want ? 'flex' : 'none'; } }
      const third = G.host.walker.mix > .5 && walking(), brawl = third && idle < 2.5 && (act || target || fight.enemies.some(a => a.d2 < 60)); if (over > .002 || brawl) { let to = brawl ? 1 : 0; const h = state.yaw, sx = camera.position.x + cos(h) * 1.5, sz = camera.position.z + sin(h) * 1.5; if (to && (G.me.inside || G.city.world.buildingAt(sx, sz) || G.city.world.buildingAt(sx - cos(h) * .7, sz - sin(h) * .7))) to = 0; over += (to - over) * (1 - exp(-dt * 4)); if (third) { camera.position.x += cos(h) * 1.35 * over; camera.position.z += sin(h) * 1.35 * over; camera.rotateOnWorldAxis(UP, .32 * over); camera.updateMatrixWorld(); } else over = 0; }
      if (fight.shake > .01 && !G.me.car && !G.reduced) { const k = fight.shake; camera.rotateZ(sin(G.time * 43) * .035 * k + fight.shakeSide * .05 * k); camera.rotateX(sin(G.time * 37) * .022 * k); camera.updateMatrixWorld(); }
    },
  };
  return api;
}

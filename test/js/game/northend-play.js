import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import { GIACOMOS } from '../inside/northend-spots.js';

const { sin, cos, min, max, abs, hypot, exp, PI, random, floor, round } = Math;
const near = a => Math.atan2(sin(a), cos(a)), pick = l => l[floor(random() * l.length)];
export const DISHES = [{ name: 'clams', col: '#e8c46a', bit: '#6a6f78' }, { name: 'red sauce', col: '#c93a24', bit: '#e8853a' }, { name: 'leeks', col: '#8fb35a', bit: '#f4efe0' }, { name: 'butternut', col: '#e08a2c', bit: '#5a2f16' }];

const CSS = `#ne-pad{position:fixed;z-index:7;inset-inline-end:calc(var(--side,20px) + 124px);bottom:calc(var(--sb,16px) + 6px);width:92px;height:92px;padding:6px;border-radius:50%;border:2px solid #17120f;box-shadow:0 0 0 1.5px #fff;background:#f4c430;color:#17120f;font:400 17px/1.02 "G Hub","G Text",system-ui,sans-serif;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer}
#ne-pad.on{background:#fff;transform:scale(.94)}#ne-pad[hidden]{display:none}#ne-pad kbd{display:block;font:700 11px/1.3 system-ui;opacity:.6}html:is(.touch,.coarse) #ne-pad kbd{display:none}
html.lefty.touch #ne-pad{inset-inline-end:auto;inset-inline-start:calc(var(--side,20px) + 124px)}
html:is(.bars,.titled,.menu,.choosing,.peek,.slammed) #ne-pad{display:none}`;

let made = null;
export const play = G => made ||= create(G);

function create(G) {
  const { T, scene, state } = G, geos = new Map(), live = new Set(); let was = null, paint = null;
  function wake(fn) { live.add(fn); if (!was) { const old = was = G.lens; G.lens = (cam, dt) => { old?.(cam, dt); for (const f of [...live]) if (live.has(f)) f(cam, dt); }; } return () => { live.delete(fn); if (!live.size && was) { G.lens = was; was = null; } }; }
  const cutting = () => !!G.mods.story?.kit?.cut?.on, walker = () => G.host.walker, first = () => !(walker()?.mix > .5);

  const tint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  const box = (w, h, d, x, y, z, c, ry = 0, rx = 0) => tint(new T.BoxGeometry(w, h, d).rotateX(rx).rotateY(ry).translate(x, y, z), c), tube = (a, b, h, x, y, z, c, s = 12, rx = 0) => tint(new T.CylinderGeometry(a, b, h, s).rotateX(rx).translate(x, y, z), c);
  const plate = i => [tube(.135, .08, .022, 0, .011, 0, '#fbf8f0', 18), tube(.1, .1, .012, 0, .024, 0, DISHES[i].col, 14), tube(.045, .085, .026, 0, .04, 0, DISHES[i].col, 10), ...[0, 1, 2, 3, 4].map(q => box(.03, .018, .022, cos(q * 1.3) * .055, .044, sin(q * 1.3) * .055, DISHES[i].bit, q)), box(.012, .012, .03, 0, .058, 0, '#3f7a34', 1)];
  const make = {
    cannoli: () => [tube(.021, .021, .115, 0, 0, 0, '#b9733a', 12, PI / 2), box(.012, .006, .116, .014, .017, 0, '#d59a58', 0), tube(.019, .012, .02, 0, 0, .064, '#fbf6ea', 10, PI / 2), tube(.012, .019, .02, 0, 0, -.064, '#fbf6ea', 10, PI / 2), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => box(.006, .006, .006, cos(i * 2.1) * .01, sin(i * 2.1) * .01, s * .072, ['#6f9a3c', '#3a2016', '#6f9a3c'][i], i)))],
    pastrybox: () => [box(.27, .1, .2, 0, .05, 0, '#f7f5ef'), box(.274, .012, .204, 0, .097, 0, '#e9e5da'), box(.276, .006, .006, 0, .1035, 0, '#c9453a'), box(.006, .006, .206, 0, .1035, 0, '#c9453a'), box(.005, .1, .005, .138, .05, 0, '#c9453a'), box(.005, .1, .005, -.138, .05, 0, '#c9453a'), box(.005, .1, .005, 0, .05, .102, '#c9453a'), box(.005, .1, .005, 0, .05, -.102, '#c9453a'), box(.05, .008, .012, 0, .109, 0, '#c9453a', .6), box(.05, .008, .012, 0, .109, 0, '#c9453a', -.6), box(.09, .001, .05, .07, .1035, .05, '#2a57a8')],
    plate0: () => plate(0), plate1: () => plate(1), plate2: () => plate(2), plate3: () => plate(3),
    tiramisu: () => [tube(.115, .07, .02, 0, .01, 0, '#fbf8f0', 18), box(.11, .055, .08, 0, .047, 0, '#efe0c0'), box(.112, .012, .082, 0, .04, 0, '#6b3d20'), box(.112, .01, .082, 0, .078, 0, '#4a2814')],
    doggybag: () => [box(.2, .24, .12, 0, .12, 0, '#c39a63'), box(.2, .03, .122, 0, .245, 0, '#b0874f'), box(.1, .07, .002, 0, .14, -.062, '#f6f0df')],
    ringbox: () => [box(.055, .035, .05, 0, .018, 0, '#23305a'), box(.055, .02, .05, 0, .045, .016, '#23305a', 0, -.7), tube(.011, .011, .004, 0, .04, 0, '#f2c84a', 10, PI / 2), box(.008, .008, .008, 0, .053, 0, '#eafcff', .8)],
    cigar: () => [tube(.0085, .0085, .1, 0, 0, 0, '#5a3520', 9, PI / 2), tube(.0092, .0092, .014, 0, 0, .028, '#c9453a', 9, PI / 2), tube(.0088, .0088, .014, 0, 0, -.056, '#8e8a84', 9, PI / 2)],
    pipingbag: () => [tube(.052, .012, .2, 0, .15, 0, '#f4efe2', 14), tube(.012, .008, .04, 0, .03, 0, '#c9ced2', 10), tube(.02, .054, .03, 0, .262, 0, '#e4dcc8', 10)],
    shell: () => [tint(new T.CylinderGeometry(.022, .022, .115, 12, 1, true).rotateX(PI / 2), '#b9733a'), tint(new T.CylinderGeometry(.019, .019, .113, 12, 1, true).scale(-1, 1, 1).rotateX(PI / 2), '#8a5228')],
    foldchairs: () => Array.from({ length: 4 }, (_, i) => [box(.44, .78, .025, 0, .42, i * .055 - .08, i % 2 ? '#8a9095' : '#7c8388', 0, .04), box(.36, .16, .032, 0, .7, i * .055 - .08, '#6b4a2f', 0, .04), box(.36, .3, .032, 0, .36, i * .055 - .08, '#6b4a2f', 0, .04), box(.03, .86, .03, .22, .43, i * .055 - .08, '#5d6468', 0, .04), box(.03, .86, .03, -.22, .43, i * .055 - .08, '#5d6468', 0, .04)]).flat(),
    openchair: () => [box(.42, .025, .4, 0, .45, 0, '#6b4a2f'), box(.42, .2, .025, 0, .78, .2, '#6b4a2f', 0, .1), ...[-.21, .21].flatMap(x => [box(.025, .92, .025, x, .45, .04, '#7c8388', 0, .32), box(.025, .56, .025, x, .23, -.02, '#7c8388', 0, -.55)])],
  };
  const mat = () => { if (!paint) { paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide }); } return paint; };
  function geo(name) { let g = geos.get(name); if (!g) { const parts = make[name]().map(p => { for (const k of Object.keys(p.attributes)) if (!['position', 'normal', 'color'].includes(k)) p.deleteAttribute(k); return p; }); g = mergeGeometries(parts, false); parts.forEach(p => p.dispose()); geos.set(name, g); } return g; }
  function model(name) { const m = new T.Mesh(geo(name), mat()); m.name = 'North End ' + name; m.userData.indoors = true; m.castShadow = !G.mobile; G.light?.wire?.(m); return m; }
  function stock(kit) { const own = kit.props.make; if (own && !own.pastrybox) for (const [n, f] of Object.entries(make)) if (!own[n]) own[n] = f; }

  let pose = null, wrapped = false;
  function wrap() { if (wrapped) return; const w = walker(); if (!w?.act) return; wrapped = true; const base = w.act; w.act = (a, dt) => { base(a, dt); if (!pose) return; for (const [arm, p] of [[a.armL, pose.L], [a.armR, pose.R]]) if (p) [arm.k, arm.x, arm.y, arm.z, arm.out] = p; }; }
  const fists = v => G.mods.cast?.player?.enable?.(v);
  async function hand(names, flip) { const kit = await G.host.guns.hands(), g = new T.Group(), m = kit.pack(...names); m.scale.x = flip ? -1 : 1; g.add(m); g.traverse(o => { o.userData.indoors = true; }); return g; }

  let holding = null;
  function drop() { holding?.free(); }
  function hold(name) {
    drop(); wrap(); fists(false); const root = new T.Group(), item = model(name); root.name = 'North End hand'; root.userData.indoors = true; root.add(item); scene.add(root); let fist = null, dead = false, t = 0, lift = 0; pose = { R: [.95, .15, -.02, -.3, .7] };
    hand(['fist_r', 'fist_r_arm']).then(h => { if (dead) return; fist = h; fist.children[0].position.z = .06; root.add(fist); }, () => {});
    const off = wake((cam, dt) => {
      t += dt; lift += ((o.mouth ? 1 : 0) - lift) * (1 - exp(-dt * 7)); root.visible = !cutting() && !G.me.car; pose.R = [.97, .15 - .12 * lift, -.02 + .28 * lift, -.3 + .12 * lift, .8]; const fp = o.near || first(); if (fist) fist.visible = fp;
      if (fp) { root.position.copy(cam.position); root.quaternion.copy(cam.quaternion); const w = .13 + .08 * min(1, cam.aspect), x = w + (.02 - w) * lift * .8, y = -.2 + sin(t * 1.6) * .003 + .115 * lift, z = -.4 + .06 * lift; if (fist) { fist.position.set(x, y, z); fist.rotation.set(.45 + .35 * lift, .24 + .35 * lift, -.15); } item.position.set(x - .022 - .01 * lift, y + .036, z - .05); item.rotation.set(.3 - .3 * lift, .75 - .6 * lift, 0); }
      else { const y = state.yaw; root.position.set(G.me.x, G.me.y, G.me.z); root.quaternion.identity(); item.position.set(cos(y) * (.17 - .14 * lift) + sin(y) * .31, 1.24 + .27 * lift, sin(y) * (.17 - .14 * lift) - cos(y) * .31); item.rotation.set(0, -y + .5, 0); }
    });
    const o = holding = { name, item, mouth: false, near: false, free() { if (dead) return; dead = true; off(); scene.remove(root); if (holding === o) { holding = null; pose = null; fists(true); } } };
    return o;
  }
  async function eat(name, bites = 2) { const o = hold(name); for (let i = 0; i < bites; i++) { await G.wait(.35); o.mouth = true; await G.wait(.5); G.mods.sound?.play?.('tick', { rate: .6, vol: .7 }); o.item.scale.multiplyScalar(.78); o.mouth = false; } await G.wait(.25); if (holding === o) o.free(); }

  function armful(slots, tall = 1.06) {
    drop(); wrap(); fists(false); const root = new T.Group(), items = []; root.name = 'North End armful'; root.userData.indoors = true; scene.add(root); pose = { L: [.97, .13, -.19, -.35, .5], R: [.97, .13, -.19, -.35, .5] }; let dead = false, hands = null, bob = 0;
    Promise.all([hand(['hand_pump', 'hand_pump_arm'], true), hand(['hand_pump', 'hand_pump_arm'], false)]).then(h => { if (dead) return; hands = h; root.add(...h); }, () => {});
    const off = wake((cam, dt) => {
      const y = state.yaw, fp = first(); bob += abs(G.me.speed) * dt; root.visible = !cutting() && !G.me.car; root.position.set(G.me.x + sin(y) * (fp ? .14 : 0), (fp ? cam.position.y - 1.68 : G.me.y) + sin(bob * 4.2) * .006, G.me.z - cos(y) * (fp ? .14 : 0)); root.rotation.set(0, -y, 0);
      if (hands) hands.forEach((h, i) => { h.visible = fp; const s = i ? 1 : -1; h.position.set(s * .1, tall - .045, -.36); h.rotation.set(-.1, -s * .35, 0); }); o.tick?.(dt, fp);
    });
    const o = holding = { root, items, slots, add(name) { const s = slots[items.length]; if (!s) return null; const m = model(name); m.position.set(...s); root.add(m); items.push(m); m.kindName = name; return m; }, take(name) { const i = items.findIndex(m => m.kindName === name); if (i < 0) return null; const [m] = items.splice(i, 1); root.remove(m); items.forEach((q, j) => q.position.set(...slots[j])); return m; }, free() { if (dead) return; dead = true; off(); scene.remove(root); if (holding === o) { holding = null; pose = null; fists(true); } } };
    return o;
  }

  function tower(count, { loose = 0, ease = 1, onDrop, onShaky } = {}) {
    const H = .108, base = .98, o = armful(Array.from({ length: count }, (_, i) => [0, base + i * H, -.42]), base); for (let i = 0; i < count; i++) o.add('pastrybox'); let s = 0, v = 0, gust = 0, next = 1, px = G.me.x, pz = G.me.z, yaw = state.yaw, side = 0, warned = 0;
    Object.defineProperties(o, { count: { get: () => o.items.length }, lean: { get: () => s } }); const lines = o.items.map(() => (random() - .5) * .1);
    o.shove = n => { v += n; };
    o.tick = dt => {
      if (cutting() || G.paused || !dt) { px = G.me.x; pz = G.me.z; yaw = state.yaw; return; }
      const dx = G.me.x - px, dz = G.me.z - pz, jump = hypot(dx, dz) > 1.5, y = state.yaw, wide = jump ? 0 : (dx * cos(y) + dz * sin(y)) / dt, pace = jump ? 0 : hypot(dx, dz) / dt, turn = jump ? 0 : near(y - yaw) / dt; px = G.me.x; pz = G.me.z; yaw = y; side += (wide - side) * (1 - exp(-dt * 12));
      const fast = max(0, pace - 1.1); if ((next -= dt) < 0) { next = .7 + random() * .9; gust = (random() - .5) * (.35 + .55 * fast) * (1 + loose * .22) * ease; }
      const calm = pace < 1.25 ? 3.4 : .4, k = 1 - o.items.length * .05; v += (gust + s * 3.1 * (pace > 1.25 ? 1 : -.8) - side * 1.05 - max(-3, min(3, turn)) * pace * .11 * k) * dt; v *= exp(-dt * calm); s += v * dt; if (pace < .4) s *= exp(-dt * 1.6);
      const n = o.items.length; o.items.forEach((m, i) => { const u = (i / max(1, n - 1)) ** 1.4; m.position.set(s * u, base + i * H - abs(s) * u * .12, -.42); m.rotation.set(0, lines[i], -s * u * .9); });
      if (abs(s) > .17) { if (!warned) { warned = 1; onShaky?.(s); } } else if (abs(s) < .08) warned = 0;
      if (abs(s) > .3 && n) { const m = o.items.pop(), at = m.getWorldPosition(new T.Vector3()); o.root.remove(m); const way = s > 0 ? 1 : -1, a = state.yaw; fall(m, at, cos(a) * way * 1.3 + sin(a) * pace * .6, sin(a) * way * 1.3 - cos(a) * pace * .6); s *= -.15; v = 0; onDrop?.(o.items.length); }
    };
    return o;
  }
  function fall(m, at, vx, vz) { scene.add(m); m.position.copy(at); let vy = .5, t = 0, down = false; const low = G.me.y + .02, off = wake((_, dt) => { t += dt; if (!down) { vy -= 9.8 * dt; m.position.x += vx * dt; m.position.z += vz * dt; m.position.y += vy * dt; m.rotation.x += dt * 5; m.rotation.z += dt * 4; if (m.position.y < low) { down = true; m.position.y = low; m.rotation.set(0, random() * 3, PI); m.scale.set(1.1, .5, 1.1); G.mods.sound?.play?.('splash', { vol: .6 }); } } if (t > 14) { off(); scene.remove(m); } }); }

  let puffMap = null;
  function puff(at, dir, n = 6, size = .22) {
    if (!puffMap) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#ffffffff'); r.addColorStop(.5, '#ffffff66'); r.addColorStop(1, '#ffffff00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); puffMap = new T.CanvasTexture(c); }
    const list = Array.from({ length: n }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: puffMap, transparent: true, depthWrite: false, opacity: 0, color: 0xe9e2d6, fog: false })); s.userData = { indoors: true, t: -i * .07, v: dir.clone().multiplyScalar(.5 + random() * .35).add(new T.Vector3((random() - .5) * .22, .08 + random() * .1, (random() - .5) * .22)) }; s.position.copy(at); s.visible = false; scene.add(s); return s; });
    const off = wake((_, dt) => { let left = 0; for (const s of list) { const u = s.userData; if ((u.t += dt) < 0) { left++; continue; } const k = u.t / 2.4; if (k >= 1) { if (s.parent) { scene.remove(s); s.material.dispose(); } continue; } left++; s.visible = !cutting(); u.v.multiplyScalar(exp(-dt * 1.3)); s.position.addScaledVector(u.v, dt); s.scale.setScalar(size * (.35 + 1.9 * k)); s.material.opacity = .34 * min(1, u.t * 5) * (1 - k); } if (!left) off(); });
  }

  let padEl = null, padKey = null;
  function pad(label, { key = 'KeyE', word = 'E' } = {}) {
    padKey?.free(); if (!padEl) { const css = document.createElement('style'); css.textContent = CSS; document.head.append(css); padEl = document.createElement('button'); padEl.id = 'ne-pad'; padEl.type = 'button'; padEl.append(document.createElement('span'), document.createElement('kbd')); padEl.oncontextmenu = e => e.preventDefault(); document.body.append(padEl); }
    const [text, kbd] = padEl.children; let down = false, taps = 0; const set = v => { if (o.dead || down === v) return; down = v; padEl.classList.toggle('on', v); if (v) { taps++; navigator.vibrate?.(8); } };
    const press = e => { e.preventDefault(); e.stopPropagation(); try { padEl.setPointerCapture(e.pointerId); } catch {} set(true); }, up = e => { e.stopPropagation(); set(false); }, busy = () => cutting() || G.paused || /\b(menu|choosing|bars)\b/.test(document.documentElement.className);
    const kd = e => { if (e.code !== key && e.code !== 'Space' || busy() || padEl.hidden) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) set(true); }, ku = e => { if (e.code === key || e.code === 'Space') set(false); }, blur = () => set(false);
    text.textContent = label; kbd.textContent = word; padEl.hidden = false; padEl.onpointerdown = press; padEl.onpointerup = padEl.onpointercancel = up; addEventListener('keydown', kd, true); addEventListener('keyup', ku, true); addEventListener('blur', blur);
    const o = padKey = { dead: false, get down() { return down && !busy(); }, get taps() { return taps; }, label(t) { if (text.textContent !== t) text.textContent = t; }, show(v) { padEl.hidden = !v; if (!v) set(false); }, free() { if (o.dead) return; set(false); o.dead = true; padEl.hidden = true; padEl.onpointerdown = padEl.onpointerup = padEl.onpointercancel = null; removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); removeEventListener('blur', blur); if (padKey === o) padKey = null; } };
    return o;
  }

  function view(fn) { let man = null; return wake((cam, dt) => { if (cutting()) return; fn(cam, dt); man ||= scene.getObjectByName('Walker'); if (man) man.visible = false; cam.updateMatrixWorld(); }); }
  function world(x, y, z) { const p = G.host.inside.on?.place || G.mods.story?.kit?.room?.()?.place, c = cos(p.turn), s = sin(p.turn); return new T.Vector3(p.x + x * c - z * s, p.y + y, p.z + x * s + z * c); }
  function sit([x, y, z], yaw, { stay = false, onUp } = {}) {
    const p = G.host.inside.on.place, seat = world(x, y, z), from = { x: state.x, z: state.z }; state.yaw = yaw + p.turn; state.pitch = -.06; let over = false, k = 0; fists(false);
    const off = view((cam, dt) => { k = min(1, k + dt * 3.5); if (stay) { state.x = from.x; state.z = from.z; } else if (hypot(state.x - from.x, state.z - from.z) > .3 || !G.host.inside.on) { o.up(); return; } cam.position.lerpVectors(cam.position.clone(), seat, k * k * (3 - 2 * k)); cam.rotation.set(state.pitch, -state.yaw, 0, 'YXZ'); });
    const o = { up() { if (over) return; over = true; off(); if (!holding) fists(true); onUp?.(); }, get over() { return over; }, free() { o.up(); } }; return o;
  }

  function smoker(run, { limit = 4.4, onPuff, onCough, easy } = {}) {
    const item = hold('cigar'), p = pad('Hold to puff'), ember = new T.Mesh(new T.SphereGeometry(.0078, 8, 6).translate(0, 0, -.064), new T.MeshBasicMaterial({ color: 0xff6a1a, toneMapped: false })), dir = new T.Vector3(), at = new T.Vector3(); item.near = true; item.item.add(ember); let lungs = 0, was = false, rest = 0, total = 0, dead = false;
    const off = run.each(dt => {
      rest -= dt; const down = p.down && rest <= 0 && !cutting(); item.mouth = down; ember.material.color.setRGB(1, .16 + (down ? .5 : 0), .03 + (down ? .1 : 0)).multiplyScalar(down ? 2 : .7);
      if (down) { lungs = easy?.() ? max(lungs, .3) : lungs + dt; total += dt; if (lungs > limit) { cough(); return; } }
      else if (was && lungs > .25) { const n = lungs; G.camera.getWorldDirection(dir); at.copy(G.camera.position).addScaledVector(dir, .32); at.y -= .09; puff(at, dir, min(10, 3 + round(n * 2.4)), .2); G.mods.sound?.play?.('whoosh', { vol: .14, rate: .5 }); onPuff?.(n); lungs = 0; }
      was = down; if (!down && lungs) lungs = 0;
    });
    function cough() { lungs = 0; was = false; rest = 1.3; G.camera.getWorldDirection(dir); at.copy(G.camera.position).addScaledVector(dir, .3); for (let i = 0; i < 3; i++) puff(at, dir.clone().multiplyScalar(2.2), 5, .24); G.emit('shake', { size: .6 }); G.mods.sound?.play?.('bark', { vol: .5, rate: .7 }); onCough?.(); }
    return { pad: p, get lungs() { return lungs; }, get full() { return lungs / limit; }, get smoking() { return item.mouth; }, get total() { return total; }, free() { if (dead) return; dead = true; off(); p.free(); item.free(); } };
  }

  function solo() {
    const ticks = new Set(), ids = new Set(), ends = []; let dead = false; const ui = () => G.mods.ui, off = wake((_, dt) => { if (G.paused) return; if (!G.host.inside.on) { run.stop(); return; } for (const f of [...ticks]) if (ticks.has(f)) f(dt); });
    const run = {
      ease: 1, get dead() { return dead; }, each(f) { ticks.add(f); return () => ticks.delete(f); }, own(o) { ends.push(o); return o; }, sfx: (n, o) => G.mods.sound?.play?.(n, o), meter: (id, o) => ui()?.meter?.(id, o), goal: (t, sub) => ui()?.objective?.(t, { sub }),
      until: test => new Promise(ok => { const f = dt => { if (test(dt)) { ticks.delete(f); ok(true); } }; ticks.add(f); ends.push({ free: () => ok(false) }); }),
      button(id, { label, run: go, when, icon, near: d = 0 }) { id = 'ne-' + id; let shown = null, word = label; ids.add(id); const f = () => { const v = !!when() && !cutting(), key = v ? word : ''; if (key === shown) return; shown = key; ui()?.prompt?.(id, v ? { label: word, icon, near: d, run: go } : null); }; ticks.add(f); return { label(t) { word = t; }, off() { ticks.delete(f); ids.delete(id); ui()?.prompt?.(id, null); } }; },
      bark: (() => { let last = -9; return (who, lines, every = 6) => { if (G.time - last < every) return; last = G.time; ui()?.say?.(who, pick(lines), { ms: 2300 }); }; })(),
      stop() { if (dead) return; dead = true; off(); ticks.clear(); for (const id of ids) ui()?.prompt?.(id, null); for (const e of ends.splice(0)) e.free(); },
    };
    return run;
  }

  function service(run, { total = 8, lose = 3, pace = 1, start = 2, patience = 40, onServe, onWalk, skip = [] } = {}) {
    const inside = G.host.inside, C = inside.crowd, spots = GIACOMOS.tables, tray = armful([[-.17, 1.03, -.43], [.17, 1.03, -.43], [0, 1.09, -.55]], 1.02), ready = [], shelf = [], gone = [], tables = spots.map(([x, z], i) => ({ i, x, z, state: 'idle', rest: 0, want: 0, left: 0, full: 1 })).filter(t => !skip.includes(t.i)); let out = 0, served = 0, lost = 0, tips = 0, next = .4, over = false, crew = null;
    const home = inside.on.place, mine = () => { const x = state.x - home.x, z = state.z - home.z, c = cos(home.turn), n = sin(home.turn); return [x * c + z * n, z * c - x * n]; }, far = (x, z) => hypot(mine()[0] - x, mine()[1] - z), held = () => tray.items.map(m => +m.kindName.slice(5));
    for (const t of tables) { const c = document.createElement('canvas'); c.width = c.height = 96; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 9; s.userData.indoors = true; s.visible = false; s.scale.setScalar(.36); s.position.copy(world(t.x, 1.72, t.z)); scene.add(s); t.bubble = s; t.g = c.getContext('2d'); }
    function draw(t) {
      const g = t.g, k = max(0, t.left / t.full), D = DISHES[t.want], hot = k < .35; g.clearRect(0, 0, 96, 96); g.fillStyle = hot ? '#ffd9d0' : '#fffdf4'; g.beginPath(); g.arc(48, 48, 40, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#17120f'; g.beginPath(); g.arc(48, 48, 41, 0, 7); g.stroke(); g.strokeStyle = hot ? '#e8311f' : k < .65 ? '#f0a51e' : '#3fae5a'; g.lineWidth = 6; g.beginPath(); g.arc(48, 48, 41, -PI / 2, -PI / 2 + PI * 2 * k); g.stroke();
      g.fillStyle = '#d8d2c4'; g.beginPath(); g.arc(48, 48, 27, 0, 7); g.fill(); g.fillStyle = D.col; g.beginPath(); g.arc(48, 48, 21, 0, 7); g.fill(); g.fillStyle = D.bit; for (let i = 0; i < 5; i++) { const a = i * 1.257 + .4, x = 48 + cos(a) * 12, y = 48 + sin(a) * 12; if (t.want % 2) g.fillRect(x - 4, y - 4, 8, 8); else { g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); } } t.bubble.material.map.needsUpdate = true; t.shown = round(k * 40);
    }
    function lay() { shelf.splice(0).forEach(m => scene.remove(m)); ready.slice(0, 5).forEach((d, i) => { const m = model('plate' + d); m.position.copy(world(-1.45 + i * .44, 1.05, GIACOMOS.pass[1] - .52)); scene.add(m); shelf.push(m); }); }
    function walkout(t) { t.state = 'idle'; t.rest = 9; t.bubble.visible = false; lost++; const who = C.folk.filter(a => a.pin?.id === 'table' + t.i); crew = C.folk; for (const a of who) { crew.splice(crew.indexOf(a), 1); if (a.hat) a.hat.visible = false; } gone.push(...who); const i = ready.indexOf(t.want); if (i >= 0) { ready.splice(i, 1); lay(); } else { const c = cooking.findIndex(q => q.want === t.want); if (c >= 0) cooking.splice(c, 1); else tray.take('plate' + t.want); } run.sfx('door', { vol: .6 }); onWalk?.(lost, t); }
    const cooking = [], closest = () => { let best = null, d = 1.12; const have = held(); for (const t of tables) if (t.state === 'wait' && have.includes(t.want)) { const f = far(t.x, t.z); if (f < d) { d = f; best = t; } } return best; };
    const atPass = () => ready.length > 0 && tray.items.length < 3 && far(...GIACOMOS.pass) < 1.25;
    const grab = run.button('grab', { label: 'Load up', icon: 'food', near: .2, when: atPass, run: () => { while (ready.length && tray.items.length < 3) tray.add('plate' + ready.shift()); lay(); run.sfx('glass', { vol: .3, rate: 1.4 }); } });
    const give = run.button('serve', { label: 'Serve them', icon: 'heart', near: .1, when: () => !!closest(), run: () => { const t = closest(); if (!t) return; tray.take('plate' + t.want); t.state = 'eat'; t.rest = 8 + random() * 5; t.bubble.visible = false; served++; const tip = 3 + round(9 * t.left / t.full); tips += tip; run.sfx('coin', { vol: .6 }); onServe?.(served, t, tip); } });
    const off = run.each(dt => {
      if (cutting() || over) return; next -= dt; const asked = tables.filter(t => t.state === 'wait').length;
      if (next <= 0 && out < total && asked < 5) { const free = tables.filter(t => t.state === 'idle' && t.rest <= 0); if (free.length) { const t = pick(free); t.state = 'wait'; t.want = floor(random() * 4); t.full = t.left = patience / (.6 + .4 * run.ease); t.bubble.visible = true; draw(t); cooking.push({ want: t.want, t: out < start ? .2 : 2.5 + random() * 2.5 }); out++; next = out < start ? .3 : (5.4 + random() * 2.2) / pace; } else next = 1; }
      for (let i = cooking.length - 1; i >= 0; i--) if ((cooking[i].t -= dt) <= 0) { ready.push(cooking[i].want); cooking.splice(i, 1); lay(); run.sfx('star', { vol: .35, rate: 1.7 }); }
      for (const t of tables) { if (t.state === 'wait') { t.left -= dt; if (t.left <= 0) { walkout(t); continue; } if (round(t.left / t.full * 40) !== t.shown) draw(t); t.bubble.position.y = world(t.x, 1.72, t.z).y + (t.left / t.full < .35 ? abs(sin(G.time * 7)) * .05 : 0); } else if (t.rest > 0 && (t.rest -= dt) <= 0) t.state = 'idle'; }
    });
    let freed = false;
    return { tables, tray, serve() { if (closest()) give.press?.(); }, load() { if (atPass()) grab.press?.(); }, get served() { return served; }, get lost() { return lost; }, get tips() { return tips; }, get ready() { return ready; }, get held() { return held(); }, get asking() { return tables.filter(t => t.state === 'wait'); }, get done() { return served + lost >= total || lost >= lose; }, pause(v) { over = v; for (const t of tables) if (t.state === 'wait') t.bubble.visible = !v; },
      free() { if (freed) return; freed = true; over = true; off(); grab.off(); give.off(); tray.free(); shelf.splice(0).forEach(m => scene.remove(m)); for (const t of tables) { scene.remove(t.bubble); t.bubble.material.map.dispose(); t.bubble.material.dispose(); } if (gone.length && C.folk === crew) crew.push(...gone); } };
  }

  return { model, stock, hold, eat, armful, tower, puff, pad, view, sit, smoker, solo, service, world, wake, fall, drop, first, get holding() { return holding; } };
}

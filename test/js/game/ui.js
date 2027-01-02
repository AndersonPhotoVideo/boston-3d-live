import { TEST } from '../tour.js';
import { icon } from './ui-icons.js';
import { cast, face, nameOf, colourOf } from './ui-faces.js';
import { createMap } from './ui-map.js';
import { createTalk } from './ui-talk.js';
import { createPhone } from './ui-phone.js';
import { createMenus } from './ui-menus.js';
import { carRadio } from '../radio.js';

const $ = id => document.getElementById(id);
const html = document.documentElement;

export function create(G) {
  const root = document.createElement('div'), cfg = G.keep('ui', { steer: 'm', look: 'm', left: false, difficulty: 1, haptics: true, started: false, spot: null });
  const touch = matchMedia('(pointer:coarse)').matches || G.mobile && navigator.maxTouchPoints > 0;
  if (TEST && touch && !cfg.thumbs) { cfg.steer = 'l'; cfg.look = 's'; cfg.thumbs = true; }
  root.id = 'game-ui'; html.classList.add('game'); html.classList.toggle('touch', touch); document.body.append(root);
  const make = (tag, cls = '', inner = '', into = root) => { const e = document.createElement(tag); if (cls) e.className = cls; if (inner) e.innerHTML = inner; if (tag === 'button') e.type = 'button'; into?.append(e); return e; };
  const write = (el, text) => { text = String(text); if (el.textContent !== text) el.textContent = text; };
  const pop = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const sound = (name, o) => G.mods.sound?.play?.(name, o);

  let click = null;
  if (touch && !navigator.vibrate) { click = make('label', 'thump', '<input type="checkbox" switch tabindex="-1">'); click.setAttribute('aria-hidden', 'true'); }
  function buzz(ms = 12) { if (!cfg.haptics) return; try { if (navigator.vibrate) navigator.vibrate(ms); else click?.click(); } catch {} }
  const tick = () => { sound('tick'); buzz(8); };

  const SHUT = '<i class="shut" aria-hidden="true"><kbd>Enter</kbd><u>×</u></i>', notes = new Map();
  function dismiss(e, ms) {
    const shut = () => { if (!notes.delete(e)) return; e.classList.add('gone'); setTimeout(() => e.remove(), 220); };
    notes.set(e, shut); e.addEventListener('pointerdown', v => v.stopPropagation()); e.addEventListener('click', v => { v.stopPropagation(); shut(); }); setTimeout(shut, ms); return shut;
  }
  function clearNote() { for (const [e, shut] of [...notes].reverse()) { if (!e.isConnected) { notes.delete(e); continue; } if (!e.getClientRects().length) continue; shut(); return true; } return false; }

  const ui = { root, G, cfg, SHUT, dismiss, make, write, pop, sound, buzz, tick, icon, face, nameOf, colourOf, cast, touch, screen: 'load', quiet: false };

  const holds = new Set(); let mineToFree = false;
  function hold(name, on) {
    if (on) { holds.add(name); if (!G.paused) { mineToFree = true; G.pause(true); } }
    else { holds.delete(name); if (!holds.size && mineToFree) { mineToFree = false; G.pause(false); } }
  }
  const layers = [];
  const letGo = () => { dispatchEvent(new Event('blur')); if (document.pointerLockElement) document.exitPointerLock(); };
  ui.layer = (el, { name = 'sheet', close = null, pause = true, back = false } = {}) => {
    const l = { el, name, close, pause, back, was: document.activeElement }; layers.push(l); letGo(); root.append(el); el.classList.add('layer'); html.classList.add('menu'); if (pause) hold(name, true);
    if (!touch) requestAnimationFrame(() => (el.querySelector('[data-first]') || el.querySelector('button:not([disabled])'))?.focus({ preventScroll: true }));
    return l;
  };
  ui.unlayer = el => {
    const i = layers.findIndex(l => l.el === el); if (i < 0) return; const [l] = layers.splice(i, 1); if (l.pause && !layers.some(o => o.name === l.name)) hold(l.name, false);
    html.classList.toggle('menu', layers.length > 0); el.classList.add('gone'); el.inert = true; setTimeout(() => el.remove(), 190);
  };
  Object.defineProperty(ui, 'top', { get: () => layers.at(-1) || null });

  const hud = make('div', '', '', root); hud.id = 'g-hud';
  const map = createMap(G, ui); ui.map = map; hud.append(map.el);
  const side = make('div', '', `<button type="button" id="g-cam" class="round" aria-label="Change camera">${icon('camera')}</button><button type="button" id="g-road" class="round" aria-label="Put the car back on the road"><svg class="gi" viewBox="0 0 24 24"><use href="#reset"/></svg></button><button type="button" id="g-radio" class="round" aria-label="Next radio station">${icon('radio')}</button><span id="g-station" class="soft out" role="status"></span>`, hud); side.id = 'g-side';
  const purse = make('div', '', `<div class="row"><button type="button" id="g-phone" class="round" aria-label="Phone">${icon('phone')}<i hidden></i></button><button type="button" id="g-pause" class="round" aria-label="Pause">${icon('pause')}</button></div><div class="row money"><svg id="g-pint" class="soft out" viewBox="0 0 30 40" role="img" aria-label="Health"><defs><clipPath id="g-glass"><path d="M4 7h22l-2.5 29h-17Z"/></clipPath></defs><path d="M4 7h22l-2.5 29h-17Z" fill="#0d1a16cc"/><g clip-path="url(#g-glass)"><g class="ale"><rect x="0" y="9" width="30" height="34" fill="#f2a81d"/><rect x="0" y="5" width="30" height="6" rx="3" fill="#fffaf0"/></g></g><path d="M4 7h22l-2.5 29h-17Z" fill="none" stroke="#17120f" stroke-width="5"/><path d="M4 7h22l-2.5 29h-17Z" fill="none" stroke="#fff" stroke-width="2.2"/></svg><b id="g-cash" class="soft out">$0</b></div><div id="g-heat" class="soft out" role="img" aria-label="Wanted level"></div><div id="g-combo"></div>`, hud); purse.id = 'g-purse';
  const time = make('div', '', '<div id="g-clock" hidden><small class="soft"></small><b></b></div><div id="g-meters"></div>', hud); time.id = 'g-time';
  const lane = make('div', '', '<div id="g-goal" class="soft out" role="status"><strong></strong><span></span></div><div id="g-toasts" role="status"></div>', hud); lane.id = 'g-lane';
  const tag = make('button', 'soft out', `<span><svg viewBox="0 0 20 20"><path d="M10 1.5 17 17l-7-3.6L3 17Z"/></svg><b>Job</b></span>`, hud); tag.id = 'g-tag'; tag.setAttribute('aria-label', 'What am I doing?');
  const speed = make('div', '', '<b>0</b><small>mph</small>', hud); speed.id = 'g-speed';
  const act = make('button', '', `<span class="disc"></span><span class="word"></span><kbd>E</kbd>`, hud); act.id = 'g-act'; act.hidden = true;
  const also = make('button', '', act.innerHTML, hud); also.id = 'g-also'; also.hidden = true; let extra = null;
  const pads = make('div', 'pads', `<button type="button" id="g-nitro" class="pad" aria-label="Boost" hidden>${icon('nitro')}</button><button type="button" id="g-out" class="pad" aria-label="Get out of the car">Get<br>out</button><button type="button" id="g-run" class="pad" aria-label="Run" aria-pressed="false">${icon('run')}</button><button type="button" id="g-reload" class="pad" aria-label="Reload">${icon('reload')}<b></b></button>`, hud); pads.id = 'g-pads';
  const curtain = make('div'); curtain.id = 'g-fade';
  const bands = make('div', '', '<i></i><i></i>'); bands.id = 'g-bars';
  const spark = make('div'); spark.id = 'g-flash';

  const relabel = { pedalGas: ['Gas'], pedalBrake: ['Brake/<br>rvrs'], pedalHand: ['Hand<br>brake'], exitBtn: [icon('out') + '<span>Get out</span>'], gunBtn: [icon('gun')], fireBtn: [icon('fire')], viewBtn: [icon('view')] }, old = {};
  for (const [id, [inner]] of Object.entries(relabel)) { const e = $(id); old[id] = e.innerHTML; e.innerHTML = inner; }
  const press = (code, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
  const touchy = (id, down, up) => { const e = $(id); e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); e.setPointerCapture(ev.pointerId); e.classList.add('on'); buzz(10); down?.(); }); const end = () => { if (!e.classList.contains('on')) return; e.classList.remove('on'); up?.(); }; e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end); e.addEventListener('lostpointercapture', end); e.addEventListener('contextmenu', ev => ev.preventDefault()); };
  for (const id of ['pedalGas', 'pedalBrake', 'pedalHand', 'fireBtn']) $(id).addEventListener('pointerdown', () => { if (html.classList.contains('game')) buzz(id === 'fireBtn' ? 18 : 8); });
  $('g-cam').onclick = () => { tick(); if (G.me.car) $('camBtn').click(); else $('viewBtn').click(); };
  $('g-road').onclick = () => { tick(); $('roadBtn').click(); };
  let tunes = null, walkman = false, mute = false;
  const stayed = new Map();
  const stay = (el, s) => { if (el.classList.contains('out')) { el.classList.remove('out'); wake(); } stayed.set(el, s); };
  const leave = el => { stayed.delete(el); el.classList.add('out'); };
  let calm = 0; const wake = () => { calm = 0; html.classList.remove('calm'); }; ui.stay = stay; ui.wake = wake;
  function radio() {
    if (G.me.car) { $('driveRadio').click(); return; }
    tunes ||= carRadio({ toast() {}, getCtx: () => G.mods.sound?.bus?.ctx });
    if (walkman) tunes.step(1); else { walkman = true; if (tunes.station() === 'RADIO OFF') tunes.start(true); else tunes.resume(true); }
  }
  let onAir = '';
  addEventListener('radio', e => { if (e.detail.name === onAir) return; onAir = e.detail.name; const n = e.detail.name.split('·')[0].trim(); if (n === 'RADIO OFF') walkman = false; write($('g-station'), n === 'RADIO OFF' ? 'Radio off' : n); if (ui.screen === 'play') stay($('g-station'), 2); });
  G.on('settings', e => { const s = e?.sound; if (!s || s.on === (mute !== true)) return; mute = !s.on; G.session?.hush?.(mute); if (walkman && !G.me.car && tunes) mute ? tunes.hold() : tunes.resume(); });
  G.on('pause', on => { if (walkman && !G.me.car && tunes) on ? tunes.hold() : tunes.resume(); });
  G.on('airwaves', on => { if (walkman && !G.me.car && tunes) on ? tunes.resume() : tunes.hold(); });
  $('g-radio').onclick = () => { tick(); radio(); };
  $('g-pause').onclick = () => { tick(); ui.menus.pause(); };
  $('g-phone').onclick = () => { tick(); ui.phone.open(); };
  const horn = { on: null };
  let poke = null; const spot3 = new G.T.Vector3();
  function onCar(x, y) {
    const c = G.session?.car, cam = G.camera; if (!c || !G.me.car) return false; const d = Math.hypot(c.x - cam.position.x, c.z - cam.position.z); if (d < 2.6) return Math.abs(x / innerWidth - .5) < .3 && y > innerHeight * .5;
    spot3.set(c.x, G.ground(c.x, c.z) + .8, c.z).project(cam); if (spot3.z > 1) return false; const r = Math.max(46, 1.5 * innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360) * d)); return Math.hypot((spot3.x + 1) / 2 * innerWidth - x, (1 - spot3.y) / 2 * innerHeight - y) < r;
  }
  document.addEventListener('pointerdown', e => { poke = e.pointerType !== 'mouse' && e.target.matches?.('canvas') && !e.target.closest('#game-ui') ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp } : null; }, true);
  document.addEventListener('pointerup', e => { const p = poke; poke = null; if (!p || p.id !== e.pointerId || e.timeStamp - p.t > 320 || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12 || ui.screen !== 'play' || layers.length || ui.quiet || !onCar(e.clientX, e.clientY)) return; cfg.honked = true; honk(true); setTimeout(() => honk(false), 280); }, true);
  let alight = -9, still = 0, jam = 0, leaving = 0, taught = 0, doorNear = false, doorT = 0;
  ui.alight = () => { alight = G.time; };
  ui.getOut = () => { if (G.me.car && !leaving) leaving = .001; };
  function atDoor() {
    for (const p of [...(G.mods.places?.list || []), ...(G.host.inside?.PLACES || [])]) for (const d of Object.values(p.doors || {})) if (d.x !== undefined && G.dist({ k: d.home || p.home, x: d.x, z: d.z }) < 9) return true;
    return false;
  }
  function needOut(dt) {
    const v = Math.abs(G.me.speed), M = G.mods.motors, c = G.session?.car; still = v < 1.2 ? still + dt : 0; if (!G.me.car) { jam = 0; return false; }
    jam = (G.session?.input?.throttle || 0) > .5 && v < .6 ? jam + dt : v > 2 ? 0 : jam; if ((M?.wrecked || M?.damage >= 1) && v < 5) return true; if (!c || still <= 0) return false;
    if (jam > 3 || G.time - alight < .5) return true; if (still < 1) return false;
    if (goal && map.left != null && map.left < 14) return true; if ((doorT -= dt) <= 0) { doorT = .5; doorNear = atDoor(); } return doorNear;
  }
  function driveTick(dt) {
    if (!G.me.car) { leaving = 0; taught = 0; return; }
    if (leaving) { const c = G.session.car; leaving += dt; if (Math.abs(G.me.speed) < 1.5 || leaving > 2.5) { leaving = 0; G.host.setDrive(false); return; } const k = Math.exp(-dt * 4); c.vx *= k; c.vy *= k; }
    if (touch && !cfg.honked && !covered() && !(goal?.left > 0) && (taught += dt) > 3) { cfg.honked = true; G.dirty(); toast('Tap your car to honk', { icon: 'horn', ms: 3600 }); }
  }
  function honk(on) { if (G.state.pinRain) on = false; if (on && !horn.on) { horn.on = G.mods.sound?.loop?.('horn', { vol: .8 }) || true; G.emit('horn', { on: true }); } else if (!on && horn.on) { horn.on.stop?.(); horn.on = null; G.emit('horn', { on: false }); } }
  let boost = null;
  $('g-out').onclick = () => ui.getOut();
  touchy('g-nitro', () => boost?.run?.(true), () => boost?.run?.(false));
  let running = false;
  const run = on => { running = on; $('g-run').setAttribute('aria-pressed', on); press('ShiftLeft', on); };
  $('g-run').onclick = () => { buzz(10); run(!running); };
  $('g-reload').onclick = () => { buzz(10); G.host.guns?.reload?.(); };

  const shown = { cash: G.cash, to: G.cash, hp: 1, heat: 0 };
  const dollars = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'); ui.dollars = dollars;
  write($('g-cash'), dollars(shown.cash));
  G.on('cash', ({ n, silent }) => {
    shown.to = G.cash; if(silent){stay($('g-cash'),4);return} if (ui.screen !== 'play') return;
    stay($('g-cash'), 3); pop($('g-cash'), n > 0 ? 'up' : 'down'); sound(n > 0 ? 'coin' : 'buy'); if (n > 0) buzz([10, 30, 10]);
  });
  G.on('broke', ({ n }) => { sound('deny'); buzz([30, 40, 30]); toast(`You're ${dollars(n - G.cash)} short.`, { icon: 'cash', tone: 'bad' }); });

  const donut = on => `<svg viewBox="0 0 24 24" class="${on ? 'hot' : ''}"><circle cx="12" cy="12" r="7" fill="none" stroke="#17120f" stroke-width="9.5"/><circle cx="12" cy="12" r="7" fill="none" stroke="${on ? '#d58a3c' : '#fff'}" stroke-width="6" opacity="${on ? 1 : .35}"/>${on ? '<path d="M5.5 12c-1-4 3-7.5 7-7 4 .2 7 3 6.5 7-.5 4-3 6.5-6.5 6.5S6.5 16 5.5 12Z" fill="none" stroke="#ff7fae" stroke-width="4.2"/><path d="m8 6.5 1.2-.8M15 6l1.2 1M18.5 11.5l.2 1.5M15.5 17.3l-1.3.6M8 16.5l-1-1.2M6 11l.3-1.3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' : ''}</svg>`;
  function stars(n) {
    n = Math.max(0, Math.min(5, Math.round(n || 0))); if (n === shown.heat) return; const more = n > shown.heat; shown.heat = n; const e = $('g-heat');
    e.setAttribute('aria-label', `Wanted: ${n} of 5 donuts`); e.classList.toggle('cold', !n); if (n) { e.innerHTML = donut(true).repeat(n); stay(e, Infinity); } else stay(e, 3); if (more) { pop(e, 'hit'); sound('star'); buzz([20, 40, 20]); }
  }
  function health(v) { v = Math.max(0, Math.min(1, v ?? 1)); if (Math.abs(v - shown.hp) < .004) return; const p = $('g-pint'), hurt = v < shown.hp - .01; if (hurt) { pop(p, 'hit'); buzz(25); } shown.hp = v; if (v < .35) stay(p, Infinity); else if (hurt || stayed.get(p) === Infinity) stay(p, 3); p.style.setProperty('--drop', (1 - v) * 29 + 'px'); p.classList.toggle('low', v < .3); p.setAttribute('aria-label', `Health ${Math.round(v * 100)} percent`); }

  let goal = null; const told = new Set();
  const covered = () => html.classList.contains('talking') || $('g-toasts').childElementCount > 0 || !!$('g-lane').querySelector('.ping') || html.classList.contains('slammed') || ui.quiet;
  function objective(text, { sub = '' } = {}) {
    const e = $('g-goal'); text = text || null; if (!text) { goal = null; e.classList.add('out'); tag.classList.add('out'); return; }
    if (goal?.text === text) { if (goal.sub !== sub) { goal.sub = sub; goal.joke = true; goal.left = Math.max(goal.left, 3); paintGoal(); } return; }
    const was = goal; goal = { text, sub, joke: !told.has(text + sub), left: 5, best: Infinity, again: -99, low: false, from: G.stats?.metres ?? 0, held: !cfg.signed }; told.add(text + sub); if (told.size > 200) told.clear();
    if (!was) tagText = ''; paintGoal();
  }
  function paintGoal() { const [a, b] = $('g-goal').children; write(a, goal.text); write(b, goal.sub); b.hidden = !goal.sub || !goal.joke; }
  function reopen(s = 5) { if (!goal) return; goal.left = Math.max(goal.left, s); wake(); }
  tag.onclick = () => { tick(); cfg.tagged = true; G.dirty(); if (goal) { goal.joke = !!goal.sub; paintGoal(); } reopen(); };
  let tagText = '', roof = false;
  function goalTick(dt) {
    const e = $('g-goal'); if (!goal) return;
    const hidden = covered(), open = goal.left > 0 && !hidden;
    if (open) { if (goal.held) { if ((G.stats?.metres ?? 0) - goal.from > 50) { goal.held = false; cfg.signed = true; goal.left = Math.min(goal.left, 1); } } else if ((goal.left -= dt) <= 0) goal.joke = false; }
    if (e.classList.contains('out') === open) { e.classList.toggle('out', !open); if (open) wake(); }
    if (tag.classList.contains('out') !== open) tag.classList.toggle('out', open);
    const far = G.me.inside ? null : map.left; if (far != null) { if (far < goal.best) goal.best = far; else if (far > goal.best + 150 && G.time - goal.again > 45) { goal.again = G.time; goal.best = far; reopen(); } }
    if (clock && !clock.up) { if (clock.s < 20 && !goal.low) { goal.low = true; reopen(); } else if (clock.s > 24) goal.low = false; }
    if (open) return; const way = G.me.inside ? null : map.bearing, words = !cfg.tagged && cfg.signed ? 'Tap: what am I doing?' : far == null ? 'Job' : map.miles(far);
    if (words !== tagText) write(tag.querySelector('b'), tagText = words); const s = tag.querySelector('svg'); tag.classList.toggle('long', words.length > 9); s.style.display = way == null ? 'none' : ''; if (way != null) s.style.transform = `rotate(${way.toFixed(2)}rad)`;
  }
  let clock = null;
  const face2 = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return s < 10 ? r.toFixed(1) : m + ':' + String(Math.floor(r)).padStart(2, '0'); };
  function timer(s, { label = '', up = false } = {}) { const e = $('g-clock'); if (s == null) { clock = null; e.hidden = true; html.classList.remove('timed'); return; } const same = clock && e.children[0].textContent === label; clock = { s, up, last: clock?.last ?? 99 }; e.hidden = false; html.classList.add('timed'); write(e.children[0], label); if (!label) leave(e.children[0]); else if (!same) stay(e.children[0], 4); paintClock(); }
  function paintClock() { const e = $('g-clock'), low = !clock.up && clock.s < 10; write(e.children[1], clock.up && clock.s >= 10 ? face2(clock.s) + '.' + Math.floor(clock.s * 10 % 10) : face2(clock.s)); e.classList.toggle('low', low); const w = Math.ceil(clock.s); if (low && w !== clock.last && clock.s > 0) { clock.last = w; sound('tick'); pop(e, 'beat'); } }
  const gauges = new Map();
  function meter(id, o) {
    let e = gauges.get(id); if (!o) { e?.remove(); gauges.delete(id); return; }
    if (!e) { e = make('div', 'gauge', '<span class="soft"></span><i><u></u></i>', $('g-meters')); gauges.set(id, e); }
    const label = o.label || '', key = label.replace(/\d+/g, '#') + (o.tone || ''); if (e.dataset.key !== key) { e.dataset.key = key; stay(e.children[0], /\d/.test(label) ? Infinity : 4); } e.setAttribute('aria-label', label + ' ' + (o.text ?? '')); e.dataset.tone = o.tone || 'gold'; write(e.children[0], label); e.children[1].firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, o.value || 0)).toFixed(3)})`;
  }
  function toast(text, { icon: name = '', tone = 'info', ms = 2800, soft = false } = {}) {
    if (ui.screen === 'explore' || soft && !ui.chatty) return; const box = $('g-toasts'), e = make('div', 'toast ' + tone, `${icon(name)}<span></span>${SHUT}`, layers.length ? root : box); e.querySelector('span').textContent = text; if (layers.length) e.classList.add('over');
    while (box.children.length > 1) box.firstChild.remove(); wake(); dismiss(e, ms); return e;
  }

  const offers = new Map(); let now = null, turn = 0;
  function prompt(id, o) { if (!o) { offers.delete(id); return; } const was = offers.get(id); offers.set(id, { ...o, id, n: was?.n ?? ++turn }); }
  const SMALL = new Set(['the', 'a', 'an', 'onto', 'into', 'to', 'of', 'with', 'for', 'on', 'in', 'and', 'at', 'your', 'from']);
  const brief = t => {
    const price = /\$[\d,]+/.exec(t)?.[0], w = t.replace(/\(.*?\)|\$[\d,]+/g, '').split(/[,.;]\s|\s[-·|]\s/)[0].trim().split(/\s+/).filter(Boolean), l = w.slice(0, 3);
    while (w.length > 3 && l.length > 1 && SMALL.has(l.at(-1).toLowerCase())) l.pop(); return l.join(' ').replace(/[,:]$/, '') + (price ? ' ' + price : '');
  };
  const doorWord = t => t.replace(/^(.*?)(tap here|press e)\s*:\s*/i, (_, a) => /walk in/i.test(a) ? '' : /walk out/i.test(a) ? 'Out to ' : '');
  function choose() {
    const list = []; const tip = $('doorTip'), s = G.host.session?.();
    const two = [...offers.values()].find(o => o.also) || null; if (two?.id !== extra?.id || two?.label !== extra?.label) { also.hidden = !two; if (two) { also.children[0].innerHTML = icon(two.icon || 'action'); write(also.children[1], brief(two.label)); also.setAttribute('aria-label', two.label); write(also.children[2], two.key); pop(also, 'drop'); } } extra = two;
    for (const o of offers.values()) if (!o.also) list.push([o.spot ? G.dist(o.spot) : o.near ?? 1, o]);
    if (!G.me.car && tip && !tip.hidden) list.push([1.2, { id: 'door', label: doorWord(tip.textContent), icon: 'in', door: true, run: () => tip.click() }]);
    if (!G.me.car && !G.me.inside && s?.nearParked?.(G.me.x, G.me.z, 5)) list.push([Math.hypot(s.parked.x - G.me.x, s.parked.z - G.me.z) * .6, { id: 'car', label: 'Get in', icon: 'car', run: () => G.host.setDrive(true) }]);
    const off = needOut(.12); if (touch) $('g-out').classList.toggle('call', off); else if (off) list.push([G.mods.motors?.wrecked || G.mods.motors?.damage >= 1 ? -1 : 1.3, { id: 'out', label: 'Get out', icon: 'out', run: ui.getOut }]);
    list.sort((a, b) => a[0] - b[0] || (b[1].n || 0) - (a[1].n || 0)); const next = list[0]?.[1] || null;
    if (next && now && next.id === now.id && next.label === now.label) { now = next; return; }
    if (!next && !now) return; now = next; act.hidden = !now; if (!now) return;
    act.children[0].innerHTML = icon(now.icon || 'action'); write(act.children[1], brief(now.label)); act.setAttribute('aria-label', now.label); wake(); write(act.children[2], now.key && now.key.length < 6 ? now.key : 'E'); pop(act, 'drop');
  }
  also.onclick = () => { if (extra) { buzz(14); sound('tick'); extra.run?.(); } };
  act.onclick = () => { if (now) { buzz(14); sound('tick'); pop(act, 'hitit'); setTimeout(() => act.classList.remove('hitit'), 140); now.run?.(); } };

  let shut = 0;
  function bars(on) { ui.quiet = !!on; html.classList.toggle('bars', !!on); if (on) letGo(); }
  function fade(on, s = .4) { curtain.style.transitionDuration = s + 's'; void curtain.offsetWidth; curtain.classList.toggle('on', !!on); const mine = ++shut; return new Promise(ok => setTimeout(() => ok(mine === shut), s * 1000 + 30)); }
  function flash(colour = '#fff') { if (G.reduced) return; spark.style.background = colour; pop(spark, 'go'); }

  Object.defineProperties(ui, { chatty: { get: () => cfg.chat === 'all' }, difficulty: { get: () => cfg.difficulty }, objectiveText: { get: () => goal?.text ?? null }, heat: { get: () => shown.heat }, secondsLeft: { get: () => clock && !clock.up ? clock.s : null } });
  Object.assign(ui, { toast, objective, timer, meter, prompt, bars, fade, flash, stars, health, hold, letGo, dollars, mark: map.mark, route: map.route,
    boost(o) { boost = o || null; $('g-nitro').hidden = !o; if (o) $('g-nitro').style.setProperty('--full', Math.max(0, Math.min(1, o.value ?? 1))); }, guns(on) { html.classList.toggle('unarmed', !on); } });
  Object.defineProperties(ui, Object.getOwnPropertyDescriptors(createTalk(G, ui))); ui.phone = createPhone(G, ui); ui.menus = createMenus(G, ui, { restore });

  function sizes() { const s = html.classList; s.toggle('lefty', !!cfg.left); s.remove('steer-s', 'steer-m', 'steer-l'); s.add('steer-' + (cfg.steer || 'm')); G.state.lookGain = { s: .7, f: 1.4 }[cfg.look] || 1; }
  ui.sizes = sizes; sizes();
  function restore(game) {
    html.classList.toggle('game', game); 
    for (const [id, [inner]] of Object.entries(relabel)) $(id).innerHTML = game ? inner : old[id];
  }

  let held = false;
  addEventListener('keydown', e => {
    if (!html.classList.contains('game') || e.metaKey || e.altKey || e.ctrlKey || !e.isTrusted) return;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }, top = layers.at(-1);
    if (top) {
      if (e.target.type === 'search' && !['Escape', 'ArrowDown', 'ArrowUp'].includes(e.code)) { e.stopImmediatePropagation(); return; }
      if (e.target.tagName === 'INPUT' && e.target.type !== 'search' && e.code.startsWith('Arrow')) { e.stopImmediatePropagation(); return; }
      if (e.code === 'Escape' || e.code === 'Backspace' || top.name === 'map' && e.code === 'KeyM' || top.name === 'phone' && (e.code === 'Tab' || e.code === 'KeyI') || top.name === 'pause' && e.code === 'KeyP') { stop(); if (!e.repeat && top.close) { tick(); (top.back1 || top.close)(); } return; }
      const list = [...top.el.querySelectorAll('button:not([disabled]),input')].filter(b => b.offsetParent), at = list.indexOf(document.activeElement);
      const go = { ArrowDown: 1, ArrowRight: 1, KeyS: 1, KeyD: 1, ArrowUp: -1, ArrowLeft: -1, KeyW: -1, KeyA: -1 }[e.code];
      if (go && list.length) { stop(); list[(at + go + list.length) % list.length].focus(); if (!e.repeat) sound('tick', { vol: .4 }); return; }
      if (e.code === 'KeyE' && at >= 0) { stop(); if (!e.repeat) list[at].click(); return; }
      if (/^Digit[1-9]$/.test(e.code)) { const b = top.el.querySelectorAll('[data-pick]')[+e.code[5] - 1]; if (b && !b.disabled) { stop(); b.click(); return; } }
      e.stopImmediatePropagation(); return;
    }
    if (ui.screen !== 'play') return;
    if (ui.talkKey(e)) { stop(); return; }
    if (/Enter$/.test(e.code) && !e.repeat && clearNote()) { stop(); return; }
    if (ui.quiet) { stop(); return; }
    if (extra && e.code === 'Key' + extra.key) { stop(); if (!e.repeat) also.click(); return; }
    if (['KeyO', 'KeyF', 'KeyV', 'KeyX'].includes(e.code) || e.code === 'KeyT' && html.classList.contains('unarmed')) { stop(); return; }
    if (e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { stop(); ui.menus.pause(); }
    else if (e.code === 'KeyM') { stop(); map.step(); }
    else if (e.code === 'Tab') { stop(); if (goal) tag.click(); }
    else if (e.code === 'KeyI') { stop(); ui.phone.open(); }
    else if (e.code === 'KeyN' && !G.me.car) { stop(); radio(); }
    else if (e.code === 'KeyE' && now) { if (!now.door) { stop(); act.click(); } }
    else if (e.code === 'KeyE' && G.me.car) { stop(); ui.getOut(); }
    else if (now?.key && e.code === 'Key' + now.key.toUpperCase()) { stop(); act.click(); }
    else if (e.code === 'KeyR' && !G.me.car) { stop(); G.host.guns?.reload?.(); }
    else if (e.code === 'KeyH') { stop(); held = true; honk(true); }
    else if (e.code === 'ShiftLeft' && G.me.car && boost) { boost.run?.(true); }
    else if (e.code === 'KeyG' && G.city.one && !G.session && !G.me.car && !G.me.inside && !G.busy && G.me.free) { stop(); G.host.setDrive(true); }
    else if (e.code === 'KeyG' && !G.me.car && G.mods.motors && !G.host.session?.()?.nearParked?.(G.me.x, G.me.z, 25)) { stop(); toast('No car of yours around. Borrow one.', { icon: 'car', tone: 'bad' }); }
  }, true);
  addEventListener('keyup', e => { if (held && e.code === 'KeyH') { held = false; honk(false); } if (e.code === 'ShiftLeft') boost?.run?.(false); }, true);
  addEventListener('blur', () => { honk(false); running = false; $('g-run').setAttribute('aria-pressed', false); });
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && ui.screen === 'play' && !layers.length && !ui.quiet && !G.state.drive && !G.host.guns?.busy && document.hasFocus()) ui.menus.pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && ui.screen === 'play' && !layers.length && !ui.quiet) ui.menus.pause(); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest?.('#steerPad,#pedals,#stick,#look,canvas')) wake(); }, true);
  for (const id of ['stick', 'look']) { const e = $(id), hold = on => e.classList.toggle('held', on); e.addEventListener('pointerdown', () => hold(true)); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(t, () => hold(false)); }
  function quietDrive(dt) {
    const busy = !G.me.car || clock || shown.heat || now || goal?.left > 0 || html.classList.contains('talking') || map.peeking || $('g-combo').querySelector(':scope>:not([hidden])') || $('g-meters').childElementCount || [...stayed.values()].some(s => s > 0);
    if (busy) wake(); else if ((calm += dt) > 6) html.classList.add('calm');
  }

  const safe = ui.safe = { l: 0, t: 0, r: innerWidth, b: innerHeight, on: false }, tops = ['g-mini', 'g-tag', 'g-purse', 'g-lane'], lows = ['g-act', 'g-also', 'g-speed', 'g-run', 'g-reload', 'g-nitro', 'g-out', 'stick', 'look', 'gunBtn', 'fireBtn', 'punchBtn', 'tossBtn', 'gunHud', 'steerPad', 'pedalHand', 'g-mini'];
  const boxOf = e => { const r = e?.getBoundingClientRect(); return r && r.width > 2 && r.height > 2 ? r : null; };
  let gauge = 0; new ResizeObserver(() => html.style.setProperty('--talk', $('g-say').offsetHeight + 'px')).observe($('g-say'));
  new ResizeObserver(() => html.style.setProperty('--time', time.offsetHeight ? time.offsetHeight + 6 + 'px' : '0px')).observe(time);
  function measure() {
    const W = innerWidth, H = innerHeight, tall = H > W, [mini, side, money, mid] = tops.map(id => boxOf($(id))); safe.on = ui.screen === 'play' && !layers.length;
    safe.l = 0; safe.r = W; safe.t = Math.max(boxOf(time)?.bottom || 0, mid && (!$('g-goal').classList.contains('out') || $('g-toasts').childElementCount || $('g-lane').querySelector('.ping')) ? mid.bottom : 0); safe.b = H * .84;
    if (tall) safe.t = Math.max(safe.t, mini?.bottom || 0, side?.bottom || 0, money?.bottom || 0); else { if (mini && (mini.top < H / 2 || !touch)) safe.l = mini.right; if (side) safe.l = Math.max(safe.l, side.right); if (money) safe.r = money.left; }
    const near = lows.map(id => boxOf($(id))).filter(r => r && r.top > H * .3), over = r => r.right > safe.l + 4 && r.left < safe.r - 4;
    for (const r of near) if (over(r) && r.top < safe.t + 84) { if (r.left + r.right < W) safe.l = Math.max(safe.l, r.right); else safe.r = Math.min(safe.r, r.left); }
    for (const r of near) if (over(r)) safe.b = Math.min(safe.b, r.top);
    safe.tight = safe.r - safe.l < 170 || safe.b - safe.t < 64;
  }
  let mph = -1, shots = '', seat = null, armed = null, look = 0, saved = 0;
  const faults = new Map();
  function safely(name, fn, mend) {
    const f = faults.get(name); if (f && f.wait-- > 0) return;
    try { fn(); } catch (e) { const n = (f?.n || 0) + 1; faults.set(name, { n, wait: Math.min(240, n * 20) }); if (n < 4) console.error('game ui ' + name, e); try { mend?.(); } catch {} }
  }
  function update(dt, paused = false) {
    safely('menus', () => ui.menus.update(dt, paused)); safely('map', () => map.update(dt, paused), () => map.route(null)); safely('talk', () => ui.talkTick(dt, paused), () => ui.hush()); safely('hud', () => refresh(dt, paused)); if (!paused && ui.screen === 'play') safely('goal', () => { goalTick(dt); driveTick(dt); quietDrive(dt); });
  }
  function refresh(dt, paused) {
    if (shown.cash !== shown.to) { const d = shown.to - shown.cash, k = Math.max(1, Math.abs(d) * Math.min(1, dt * 9)); shown.cash = Math.abs(d) <= k ? shown.to : shown.cash + Math.sign(d) * k; write($('g-cash'), dollars(shown.cash)); }
    if (paused || ui.screen !== 'play') return;
    if ((gauge -= dt) <= 0) { gauge = .4; measure(); }
    if (!ui.quiet) for (const [el, s] of stayed) { if (s === Infinity) continue; if (s - dt <= 0) leave(el); else stayed.set(el, s - dt); }
    if (clock) { clock.s += clock.up ? dt : -dt; if (clock.s < 0) clock.s = 0; paintClock(); }
    if ((look -= dt) <= 0) { look = .12; choose(); const a = document.body.classList.contains('armed'); if (a !== armed) { armed = a; html.classList.toggle('shooting', a); } if (a) { const n = /(\d+) \//.exec($('gunHud').textContent)?.[1] ?? '...'; if (n !== shots) write($('g-reload').lastChild, shots = n); } }
    if (roof !== !!G.me.inside) { roof = !!G.me.inside; html.classList.toggle('indoors', roof); if (roof) { map.unpeek(); if (document.body.classList.contains('armed')) G.host.guns.pick(-1); } }
    if (seat !== G.me.car) { seat = G.me.car; html.classList.toggle('driving', seat); if (seat && running) run(false); if (seat) { walkman = false; tunes = null; if (mute = G.store.sound?.on === false) G.session?.hush?.(true); } }
    if (seat) { const v = Math.round(Math.abs(G.me.speed) * 2.237), fast = v > 15; if (v !== mph) { mph = v; speed.children[0].textContent = v; html.classList.toggle('fast', fast); } }
    if ((saved -= dt) <= 0) { saved = 5; if (G.me.free && !G.me.inside && !G.busy) { const p = G.saveSpot(); cfg.spot = { ...p, x: +p.x.toFixed(1), z: +p.z.toFixed(1), yaw: +p.yaw.toFixed(2) }; } }
  }
  G.on('ready', () => { map.load().catch(e => console.warn('game map', e)); ui.menus.arrive(); });
  return Object.assign(ui, { update });
}

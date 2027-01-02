import { icon, CONE } from './ui-icons.js';
import { BLANK, guide, seat } from '../tour.js';

const TIPS = ['The Pike is free if you never slow down.', 'A yellow light means go. So does a red one, briefly.', 'Storrow Drive is ten feet tall. Your truck is eleven.', 'That chair in the parking spot is legally a person.', 'Directions here come in donut shops, not in miles.', 'Never honk first. Honk second, longer.', 'If you can read the street sign, you already missed it.'];
const HAND = '<svg class="hand" viewBox="0 0 120 150" aria-hidden="true"><g stroke="#17120f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M30 150v-34h60v34Z" fill="#c22a20"/><path d="M26 124h68" stroke="#f6f3ea" stroke-width="6"/><path d="M24 84c-6-16 4-24 14-20l6 6V62h32v8c6-8 18-6 20 4 2 14 0 34-10 46H36C28 110 28 96 24 84Z" fill="#f0bd97"/><path d="M50 72V30c0-10 20-10 20 0v42" fill="#f0bd97"/><path d="M34 70c0-10 16-12 17 0v16c-2 8-15 8-16 0ZM69 70c1-12 17-10 17 0l-1 16c-1 8-14 8-16 0ZM85 74c3-8 14-6 13 3l-2 12c-2 7-11 6-12-1Z" fill="#f0bd97"/><path d="M27 92c10-8 26-8 32 0 4 8-4 12-12 11-6 0-8 4-10 8" fill="#f0bd97"/><path d="M38 40h44v8H38Z" fill="#c94a0c"/><path d="M44 40 55 4h10l11 36Z" fill="#ff7a1f"/></g><path d="M52.5 15h15l2.5 8H50ZM48 30h24l1.5 5h-27Z" fill="#fff"/></svg>';

export function createMenus(G, ui, { restore }) {
  const { make, cfg, root } = ui, html = document.documentElement, { host } = G;
  window.boston?.post?.wet?.choose(cfg.wet || 'auto');
  let title = null, spin = 0, centre = null, wheel = false, pauseEl = null, chip = null, leaving = false, path = null, told = false;
  function line(into, stops) {
    const l = make('div', 'tline', '', into);
    stops.forEach(([word, sub, run, first], i) => {
      const b = make('button', 'stop', '<i></i><span><b></b><small></small></span>', l), s = b.querySelector('small');
      b.querySelector('b').textContent = word; s.textContent = sub || ''; s.hidden = !sub; if (first) b.dataset.first = '1'; b.style.setProperty('--i', i);
      b.onclick = () => { ui.sound('tick'); ui.buzz(15); run(b); };
    });
    return l;
  }

  function arrive() {
    const s = G.state; wheel = s.drive; if (wheel) host.exitDrive();
    centre = { k: G.key, x: s.x, z: s.z, yaw: s.yaw, car: wheel }; spin = s.yaw + 2.4;
    const live = G.mods.story?.live;
    if (host.crashed && cfg.started && (live?.falls || 0) < 3) { start(true, true, centre).then(() => { if (host.tour) G.host.trip ||= guide(G, host.tour); ui.fade(false, .6); }); html.classList.add('up'); return; }
    if (host.tour?.at) { const s = host.tour.at; start(false, true, s.inside ? { ...centre, car: false } : { k: s.k, x: s.x, z: s.z, yaw: s.yaw, car: !!s.car, mark: s.mark }).then(async () => { if (s.inside) { await host.visit(s.inside); if (s.stand) host.inside.stand(...s.stand); } G.host.trip = guide(G, host.tour); ui.fade(false, .4); }); html.classList.add('up'); return; }
    if (G.params.get('title') === '0' || G.params.has('mods') && G.params.get('title') !== '1') { start(false, true); html.classList.add('up'); return; }
    show();
  }
  function show() {
    ui.screen = 'title'; html.classList.add('titled'); html.classList.remove('exploring'); document.body.classList.remove('clean'); restore(true); chip?.remove(); chip = null;
    Object.assign(G.state, { takeoff: { x: centre.x, z: centre.z, yaw: centre.yaw, pitch: 0 }, overview: false, fly: true }); host.modes(); orbit(); glide(0);
    const old = cfg.started; title?.remove();
    title = make('div', '', `<div class="pub"><div class="iron"></div><div class="sign">${HAND}<h1>Masshole</h1><p>A Boston driving comedy</p></div></div><div class="stopsign"><header>Outbound<em>to trouble</em></header></div><p class="credit">Map data © OpenStreetMap contributors</p>`); title.id = 'g-title';
    line(title.querySelector('.stopsign'), [
      old ? ['Continue', G.mods.story?.live ? `Back into ${G.mods.story.live.title}` : `${ui.dollars(G.cash)} and a bad attitude`, () => start(true), true] : ['Play', G.store.friends ? `${ui.dollars(G.cash)}, a very fast car, no parking` : 'Forty bucks, no car, no parking', () => start(false), true],
      ['Just explore', 'Only the city, no game', explore],
      ...(old ? [['New game', 'Forget everything you did', fresh]] : []),
      ...(G.mods.hustle?.titles?.() || []),
      ['Settings', 'Sound, controls, how hard', settingsSheet],
    ]);
    html.classList.add('up'); G.mods.sound?.music?.('title');
    if (!ui.touch) title.querySelector('[data-first]').focus({ preventScroll: true });
    try { if (sessionStorage.getItem('masshole.fresh')) { sessionStorage.removeItem('masshole.fresh'); setTimeout(() => start(false), 300); } } catch {}
  }
  function orbit() {
    const p = G.here(centre), w = G.city.world, base = G.ground(p.x, p.z); path = { R: 150, up: 1e9 };
    for (const R of [110, 150, 195, 245]) {
      let top = 48;
      for (let i = 0; i < 72; i++) for (const r of [R - 22, R, R + 14]) { const b = w.buildingAt(p.x + Math.sin(i * Math.PI / 36) * r, p.z - Math.cos(i * Math.PI / 36) * r); if (b) top = Math.max(top, b.h ?? 70); }
      if (top + 42 < path.up - 12) path = { R, up: top + 42 };
    }
    path.y = base + path.up; path.tilt = -Math.min(.62, Math.atan2(path.up - 22, path.R) * .8);
  }
  function glide(dt) {
    const p = G.here(centre), s = G.state, { R } = path; spin += dt * (G.reduced ? .006 : .03);
    s.fly = true; s.x = p.x + Math.sin(spin) * R; s.z = p.z - Math.cos(spin) * R; s.alt = path.y + Math.sin(spin * 2) * 6; s.yaw = spin + Math.PI + .22; s.pitch = path.tilt;
  }
  async function fresh() {
    const i = await ui.ask('Start over?', [{ label: 'Burn it all down', sub: 'Cash, cars, jobs and flamingos, gone', icon: 'fire' }], { close: 'Keep my life' });
    if (i !== 0) return;
    try { sessionStorage.setItem('masshole.fresh', '1'); } catch {}
    G.wipe();
  }
  async function start(again, instant = false, here = null) {
    if (leaving) return; leaving = true;
    const first = !cfg.started, spot = here || again && (G.mods.story?.live?.spot || cfg.spot) || centre;
    if (title) title.inert = true;
    if (!instant) { title?.classList.add('gone'); await ui.fade(true, .45); }
    title?.remove(); title = null; html.classList.remove('titled'); document.body.classList.remove('clean');
    G.mods.sound?.music?.(null);
    G.state.takeoff ||= { x: spot.x, z: spot.z, yaw: spot.yaw || 0, pitch: 0 };
    try { await G.teleport({ k: spot.k, x: spot.x, z: spot.z }, spot.yaw || 0); } catch (e) { console.error(e); }
    if (G.state.fly) { G.state.fly = false; host.modes(); }
    ui.screen = 'play'; cfg.started = true; G.dirty(); leaving = false; if (host.tour && !host.tour.at) host.trip ||= guide(G, host.tour);
    const car = here ? here.car : again && !G.mods.story?.live && cfg.spot?.car;
    G.emit('play', { again, first }); if (!BLANK && window.blackbox?.fell && !told) { told = true; G.after(2, window.blackbox.offer); }
    if (car && !G.busy) try { if (here) seat(G, here); await host.enterDrive(); } catch (e) { console.error(e); }
    if (!instant && !ui.quiet) await ui.fade(false, .6);
  }
  async function explore() {
    if (leaving) return; leaving = true;
    await ui.fade(true, .35);
    title?.remove(); title = null; html.classList.remove('titled'); G.mods.sound?.music?.(null); ui.screen = 'explore'; ui.map.route(null);
    await G.teleport({ k: centre.k, x: centre.x, z: centre.z }, centre.yaw);
    restore(false); html.classList.add('exploring'); if (wheel) await host.enterDrive(); host.modes(); leaving = false; G.emit('explore');
    chip = make('button', 'backgame', `${CONE}<span>Play Masshole</span>`);
    chip.onclick = async () => {
      await ui.fade(true, .35); if (G.state.drive) host.exitDrive(); if (G.me.inside) host.inside.leave?.();
      centre = { k: G.key, x: G.state.x, z: G.state.z, yaw: G.state.yaw }; show(); ui.fade(false, .4);
    };
    ui.fade(false, .4);
  }

  function pause() {
    if (pauseEl || ui.screen !== 'play' || ui.top) return;
    const el = pauseEl = make('div', 'sheet pausing', '<div class="stopsign"><header>Double-parked<em>game paused</em></header></div>', null);
    line(el.firstChild, [['Back to it', '', resume, true], ['Map', '', () => { resume(); ui.map.open(); }], ['Phone', '', () => { resume(); ui.phone.open(); }], ...(host.trip ? [["What's new", 'Jump to a place that changed', () => { resume(); host.trip.pick(); }]] : []), ['Settings', '', settingsSheet], ['Quit to title', BLANK ? 'Progress resets on reload' : 'Your stuff is saved', quit]]);
    const quick = make('div', 'quick', '', null); const snd = G.keep('sound', { on: true, music: true, speech: true, vol: .8 }), click = id => () => { resume(); document.getElementById(id).click(); }, car = G.me.car; for (const [name, pic, run] of [car && !ui.touch && ['Get out', 'out', () => { resume(); ui.getOut(); }], ['Sound', 'horn', b => { snd.on = !snd.on; paint(b); G.dirty(); G.mods.sound?.apply?.(); G.emit('settings', { ui: cfg, sound: snd }); }], ['Camera', 'camera', click('g-cam')], car && ['Unstuck', 'road', click('g-road')]].filter(Boolean)) { const b = make('button', 'quickly', ui.icon(pic) + '<span></span>', quick); b.lastChild.textContent = name; if (name === 'Sound') paint(b); b.onclick = () => { ui.sound('tick'); ui.buzz(15); run(b); }; } function paint(b) { b.setAttribute('aria-pressed', snd.on); b.lastChild.textContent = snd.on ? 'Sound on' : 'Sound off'; } el.firstChild.firstChild.after(quick);
    const d = G.mods.garage?.dream; if (d) { const b = make('button', 'dream', '<span class="what"><b></b><small></small></span><i><u></u></i>', null); b.querySelector('b').textContent = 'The blue ' + d.name; b.querySelector('small').textContent = d.part < 1 ? `${ui.dollars(d.cash)} of ${ui.dollars(d.price)}` : 'You can afford it. Go.'; b.querySelector('u').style.width = d.part * 100 + '%'; b.onclick = () => { ui.sound('tick'); resume(); G.mods.garage.open(d.id); }; el.firstChild.append(b); }
    ui.layer(el, { name: 'pause', close: resume }); G.mods.sound?.quiet?.(true);
  }
  function resume() { if (!pauseEl) return; const el = pauseEl; pauseEl = null; G.mods.sound?.quiet?.(false); ui.unlayer(el); }
  async function quit() {
    const c = { k: G.me.k, x: G.me.x, z: G.me.z, yaw: G.me.yaw, car: G.me.car };
    if (!G.busy && !G.me.inside) cfg.spot = G.city.one ? G.saveSpot() : c;
    G.dirty(); resume();
    if (G.busy) { location.reload(); return; }
    await ui.fade(true, .35);
    if (G.state.drive) host.exitDrive(); if (G.me.inside) host.inside.leave?.();
    centre = c; wheel = false; G.emit('quit'); show(); ui.fade(false, .5);
  }

  function settings(into) {
    const snd = G.keep('sound', { on: true, music: true, speech: true, vol: .8 });
    const kept = () => { G.dirty(); G.mods.sound?.apply?.(); ui.sizes(); G.emit('settings', { ui: cfg, sound: snd }); };
    const flip = (label, get, set, sub = '') => {
      const b = make('button', 'line flip', '<span class="what"><b></b><small></small></span><i class="toggle"></i>', into), s = b.querySelector('small');
      b.querySelector('b').textContent = label; s.textContent = sub; s.hidden = !sub; b.setAttribute('role', 'switch');
      const paint = () => b.setAttribute('aria-checked', !!get()); b.onclick = () => { set(!get()); paint(); kept(); ui.tick(); }; paint();
    };
    const pick = (label, names, get, set, sub = '') => {
      const r = make('div', 'line choice', '<span class="what"><b></b><small></small></span><span class="seg" role="group"></span>', into), g = r.querySelector('.seg');
      const s = r.querySelector('small'); s.textContent = sub; s.hidden = !sub; r.querySelector('b').textContent = label; g.setAttribute('aria-label', label);
      const paint = () => [...g.children].forEach((b, i) => b.setAttribute('aria-pressed', get() === names[i][0]));
      for (const [v, n] of names) { const b = make('button', '', '', g); b.textContent = n; b.onclick = () => { set(v); paint(); kept(); ui.tick(); }; }
      paint();
    };
    const pin = G.keep('pinControls', {assist:true});
    flip('Aim help', () => pin.assist, v => { pin.assist = v; });
    flip('Sound', () => snd.on, v => { snd.on = v; });
    const slide = (label, key, done) => { const row = make('label', 'line', '<span class="what"><b></b></span>', into), range = document.createElement('input'); row.querySelector('b').textContent = label; Object.assign(range, { type: 'range', min: 0, max: 100, value: Math.round((snd[key] ?? .8) * 100) }); range.oninput = () => { snd[key] = range.value / 100; kept(); }; range.onchange = done; row.append(range); };
    slide('Volume', 'vol', () => ui.sound('coin')); slide('City sound', 'city');
    flip('Music', () => snd.music, v => { snd.music = v; });
    flip('Voices', () => snd.speech, v => { snd.speech = v; }, 'Your browser reads the lines out loud, badly');
    if (G.store.talk) flip('Street captions', () => G.store.talk.bubbles, v => { G.store.talk.bubbles = v; }, 'What strangers say, written over their heads');
    pick('Little messages', [['key', 'Important'], ['all', 'All']], () => cfg.chat || 'key', v => { cfg.chat = v; }, 'Important leaves out the jokes and small talk. Tap any message to close it');
    pick('How hard', [[0, 'Tourist'], [1, 'Local'], [2, 'Masshole']], () => cfg.difficulty, v => { cfg.difficulty = v; G.emit('difficulty', v); });
    pick(ui.touch ? 'Look speed' : 'Mouse speed', [['s', 'Slow'], ['m', 'Medium'], ['f', 'Fast']], () => cfg.look, v => { cfg.look = v; });
    if (ui.touch) {
      pick('Steering size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], () => cfg.steer, v => { cfg.steer = v; });
      flip('Left-handed', () => cfg.left, v => { cfg.left = v; }, 'Swaps the thumbs around');
    }
    if (ui.touch) pick('Smoothness', [['auto', 'Auto'], ['30', 'Steady 30'], ['free', 'Free']], () => cfg.pace || (cfg.steady === true ? '30' : 'auto'), v => { cfg.pace = v; cfg.steady = v === '30'; }, 'Auto picks what feels best. Steady 30 runs cooler, Free runs as fast as it can');
    if (window.boston?.post?.rush && !G.reduced) flip('Speed blur', () => cfg.blur !== false, v => { cfg.blur = v; }, 'The street streaks past when you drive fast');
    const sky = G.mods.sky; if (sky) pick('Time of day', [['auto', 'Moves'], ['day', 'Day'], ['low', 'Low sun'], ['sunset', 'Sunset'], ['night', 'Night']], () => sky.mode, v => sky.choose(v));
    { const tod = G.host.tod, row = make('label', 'line', '<span class="what"><b>Exposure</b><small>How bright the picture is. The middle is normal</small></span>', into), range = document.createElement('input'); Object.assign(range, { type: 'range', min: -100, max: 100, value: Math.round(Math.log2(tod.bright) * 100) }); range.oninput = () => { if (Math.abs(range.value) < 6) range.value = 0; tod.brighten(2 ** (range.value / 100)); }; row.append(range); }
    if (window.boston?.post?.wet) pick('Wet streets at night', [['auto', 'Auto'], ['on', 'On'], ['off', 'Off']], () => cfg.wet || 'auto', v => { cfg.wet = v; window.boston.post.wet.choose(v); }, 'Lights mirrored on the road. Auto turns it down if your computer struggles');
    if (window.boston?.post?.rays) flip('Sunbeams', () => cfg.rays !== false, v => { cfg.rays = v; }, 'Soft light between the buildings when the sun is low');
    if (ui.touch) flip('Buzz', () => cfg.haptics, v => { cfg.haptics = v; }, 'Shakes the phone on hits, where it can');
    if (document.fullscreenEnabled && !navigator.standalone) flip('Full screen', () => !!document.fullscreenElement, v => v ? document.documentElement.requestFullscreen().catch(() => {}) : document.exitFullscreen());
    if (!ui.touch) make('div', 'keylist', [['W A S D', 'Move or drive'], ['Shift', 'Run, or boost'], ['E', 'Do the thing, or get out'], ['Space', 'Roll, jump or hand brake'], ['Left mouse', 'Fire or punch'], ['Right mouse', 'Aim'], ['Z', 'Crouch, or slide while running'], ['T', 'Next gun'], ['H', 'Horn'], ['C', 'Camera'], ['R', 'Reload, or back on the road'], ['G', 'In or out of the car'], ['N', 'Radio'], ['M', 'Map, twice for all of it'], ['Tab', 'What am I doing?'], ['I', 'Phone'], ['P', 'Pause']].map(([k, t]) => `<div><kbd>${k}</kbd><span>${t}</span></div>`).join(''), into);
    const bb = BLANK ? null : window.blackbox;
    if (bb) {
      flip('Show phone stats', () => bb.shown, v => bb.show(v), 'Speed, memory and errors along the bottom');
      const c = make('button', 'btn', bb.crashes ? 'Copy crash report' : 'Copy phone report', into); c.onclick = async () => { ui.tick(); c.textContent = await bb.copy() ? 'Copied. Paste it to Claude' : 'Could not copy'; };
    }
    const z = make('button', 'btn danger', 'Reset save', into); z.onclick = fresh;
  }
  function settingsSheet() {
    const el = make('div', 'sheet set', `<div class="board"><header><h2>Settings</h2><button type="button" class="round" aria-label="Close settings">${icon('close')}</button></header><div class="list"></div></div>`, null), shut = () => ui.unlayer(el);
    el.querySelector('header button').onclick = () => { ui.tick(); shut(); };
    settings(el.querySelector('.list')); ui.layer(el, { name: 'settings', close: shut });
  }
  html.style.setProperty('--tip', JSON.stringify(TIPS[Math.floor(Math.random() * TIPS.length)]));
  return { arrive, pause, resume, settings, settingsSheet, show, explore, start, quit, update(dt) { if (ui.screen === 'title' && !G.paused && !leaving) glide(dt); } };
}

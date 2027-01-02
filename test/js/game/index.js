import { convert, KEYS, MAPS, within } from '../aerial/maps.js';

const MODULES = ['sky', 'sound', 'ui', 'cast', 'motors', 'garage', 'law', 'places', 'story', 'hustle', 'chaos', 'talk', 'corner-folk'];
import { BLANK, FRIENDS, SAVE as SLOT, TEST } from '../tour.js';

export async function createGame(host) {
  const { T, scene, camera, renderer, state, mobile, light } = host, params = new URLSearchParams(location.search);
  const heard = new Map(), clocks = new Set(), pinned = new Set(), mods = {}, store = BLANK ? {} : read();
  let home = host.city().key, dirty = false, wrote = 0, paused = false;

  function read() { try { return JSON.parse(localStorage.getItem(SLOT)) || {}; } catch { return {}; } }
  function write() {
    dirty = false; wrote = performance.now();
    if (BLANK) return;
    try { localStorage.setItem(SLOT, JSON.stringify(store)); } catch {}
  }
  function keep(name, first = {}) { const had = store[name]; return store[name] = had && typeof had === 'object' ? Object.assign(had, { ...first, ...had }) : { ...first }; }

  const on = (name, fn) => { (heard.get(name) || heard.set(name, new Set()).get(name)).add(fn); return () => heard.get(name).delete(fn); };
  const emit = (name, data) => { for (const fn of [...(heard.get(name) || [])]) try { fn(data); } catch (e) { console.error('game', name, e); } };
  const after = (s, fn) => { const c = { t: s, fn }; clocks.add(c); return () => clocks.delete(c); };
  const every = (s, fn) => { const c = { t: s, fn, again: s }; clocks.add(c); return () => clocks.delete(c); };
  const wait = s => new Promise(done => after(s, done));

  const here = spot => { const [x, z] = spot.k === home ? [spot.x, spot.z] : convert(spot.k, home, spot.x, spot.z); return { x, z, turn: host.city().one ? -MAPS[spot.k].angle : MAPS[spot.k].angle - MAPS[home].angle }; };
  const there = (x, z, k = home) => { if (k === home) return { k, x, z }; const [a, b] = convert(home, k, x, z); return { k, x: a, z: b }; };
  const ground = (x, z) => { const c = host.city(); return c.height(x, z) + c.world.pavementY(x, z); };
  const me = { k: home, x: state.x, z: state.z, y: 0, yaw: 0, speed: 0, car: false, inside: false, free: true };
  const dist = spot => { const p = here(spot); return Math.hypot(p.x - me.x, p.z - me.z); };

  function pin(object, spot, { y = 0, yaw = 0, tilt = false } = {}) {
    const p = { object, spot, y, yaw, tilt };
    pinned.add(p); if (!object.parent) scene.add(object); seat(p); light.wire?.(object);
    return { get spot() { return p.spot; }, move(next, turn = p.yaw) { p.spot = next; p.yaw = turn; seat(p); }, free() { pinned.delete(p); object.removeFromParent(); } };
  }
  function seat(p) { const h = here(p.spot); p.object.position.set(h.x, ground(h.x, h.z) + p.y, h.z); p.object.rotation.y = -(p.yaw + h.turn); }

  const wallet = keep('wallet', { cash: 40, earned: 0, spent: 0 });
  const stats = keep('stats', { played: 0, metres: 0, best: 0 });
  const G = {
    T, scene, camera, renderer, state, mobile, light, host, params, mods, me, store, KEYS, MAPS, convert, within,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    get city() { return host.city(); }, get key() { return home; }, get district() { return host.city().world.district?.(me.x, me.z) || home; }, get session() { return host.session(); }, get life() { return host.city().life; },
    get cash() { return wallet.cash; }, wallet, stats, time: 0, busy: '',
    on, emit, after, every, wait, keep, dirty() { dirty = true; }, wipe() { for (const k of Object.keys(store)) delete store[k]; write(); location.reload(); },
    here, there, ground, dist, pin,
    saveSpot() {
      const k = G.district, p = there(me.x, me.z, k);
      return { ...p, yaw: me.yaw + (MAPS[k].angle - MAPS[home].angle), car: me.car };
    },
    pay(n, why = '', silent = false) { n = Math.round(n); wallet.cash += n; wallet.earned += n; dirty = true; emit('cash', { n, why, silent }); return wallet.cash; },
    spend(n, why = '') { n = Math.round(n); if (wallet.cash < n) { emit('broke', { n, why }); return false; } wallet.cash -= n; wallet.spent += n; dirty = true; emit('cash', { n: -n, why }); return true; },
    get paused() { return paused; }, pause(v) { if (paused === v) return; paused = v; emit('pause', v); },
    claim(name) { if (G.busy && G.busy !== name) return false; G.busy = name; emit('busy', name); return true; }, release(name) { if (G.busy === name) { G.busy = ''; emit('busy', ''); } },
    async teleport(spot, yaw = 0) { await host.travel(spot, yaw); sense(0); },
  };

  function sense(dt) {
    const city = host.city(), s = host.session();
    if (city.key !== home) { const from = home; home = city.key; for (const p of pinned) seat(p); emit('home', { from, to: home, move: (x, z) => convert(from, home, x, z), turn: MAPS[from].angle - MAPS[home].angle }); }
    const x = state.x, z = state.z, step = me.k === home ? Math.hypot(x - me.x, z - me.z) : 0;
    me.k = home; me.x = x; me.z = z; me.yaw = state.yaw; me.car = !!(state.drive && s); me.inside = !!host.inside.on; me.y = me.inside ? host.inside.y : ground(x, z);
    me.speed = me.car ? s.car.vx : dt ? step / dt : 0; me.free = !state.fly && !state.overview;
    if (step < 20) stats.metres += step;
  }

  function update(dt) {
    sense(dt);
    if (paused) { mods.ui?.update?.(dt, true); return; }
    G.time += dt; stats.played += dt;
    for (const c of [...clocks]) if ((c.t -= dt) <= 0) { if (c.again) c.t += c.again; else clocks.delete(c); try { c.fn(); } catch (e) { console.error('game clock', e); } }
    for (const name of MODULES) try { mods[name]?.update?.(dt); } catch (e) { fault(name, e); }
    if (performance.now() - wrote > (dirty ? 1500 : 20000)) write();
  }
  const faults = new Map();
  function fault(name, e) { const n = (faults.get(name) || 0) + 1; faults.set(name, n); if (n < 4) console.error('game ' + name, e); if (n > 240) { console.error('game: ' + name + ' switched off'); mods[name].update = null; } }

  addEventListener('pagehide', write);
  if (BLANK) addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) write(); });
  const only = params.get('mods')?.split(','), lost = [], pause = ms => new Promise(ok => setTimeout(ok, ms));
  const load = async name => {
    for (let i = 0; ; i++) try { return await import('./' + name + '.js'); } catch (e) {
      if (i > 1 || e instanceof SyntaxError) throw e; await pause(500 * (i + 1));
    }
  };
  for (const name of MODULES) {
    if (only && !only.includes(name)) continue;
    let kit = null; try { kit = await load(name); mods[name] = await kit.create(G); } catch (e) { if (!kit) lost.push(name); console.error('game module ' + name, e); }
  }
  if (TEST && !BLANK && !lost.length && !only) try { (await load('stocked')).stock(G); } catch (e) { console.error('stocked', e); }
  if (FRIENDS && !lost.length && !only) try { (await load('friends')).welcome(G); } catch (e) { console.error('friends', e); }
  if (!lost.length || !window.startAgain?.()) window.startedWell?.();
  sense(0); emit('ready', G);
  return Object.assign(G, { update });
}

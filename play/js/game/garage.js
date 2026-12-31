import { STOCK, PARTS, HORNS, DREAM, NUDGES, partPrice, paintPrice } from './garage-stock.js';
import { findVehicle } from '../vehicles/index.js';
import { setCoat } from '../vehicles/forge.js';

const POWER = [1, 1.1, 1.22, 1.38], REVS = [1, 1.02, 1.04, 1.07], GRIP = [1, 1.06, 1.13, 1.22];
const NITRO = [{ thrust: 13, drain: 0.3, refill: 0.045 }, { thrust: 15.5, drain: 0.26, refill: 0.055 }, { thrust: 18.5, drain: 0.22, refill: 0.065 }, { thrust: 23, drain: 0.18, refill: 0.08 }];
const LAGOON = { k: 'backbay', x: 765, z: -252 };
const TUNE = [[0, 1], [0.16, 1.26], [0.32, 1.5], [0.5, 2], [0.78, 1.5], [0.94, 2]];

export function create(G) {
  const mine = G.keep('garage', { cars: {}, current: '', honks: 0, secret: false, nudge: 0 });
  const byId = new Map(STOCK.map(c => [c.id, { ...c, name: c.id === 'storrow-gt' ? 'Storrow GT' : findVehicle(c.id)?.name || c.id }]));
  const base = new WeakMap(); let rig = null, shop = null, calling = null, honked = 0, told = 0;
  const has = id => Object.hasOwn(mine.cars, id), kit = id => mine.cars[id] || null;
  const say = (text, o) => G.mods.ui?.toast?.(text, { icon: 'car', ...o }), noise = (name, o) => G.mods.sound?.play?.(name, o);
  const lot = () => STOCK.map(c => ({ ...byId.get(c.id), owned: has(c.id), hidden: !!c.secret && !mine.secret && !has(c.id), current: mine.current === c.id, kit: kit(c.id) }));

  const drivenId = () => { const s = G.session?.spec; return !G.session ? '' : s?.street ? '' : s?.id || 'storrow-gt'; };
  const coatOf = colour => colour == null ? null : { color: colour, flop: undefined };
  function wear(id) { const k = kit(id); setCoat(id, k ? coatOf(k.paint) : null); }

  function fit() {
    const s = G.session; if (!s) return; const v = s.vehicle, V = v?.V; if (!V) return;
    const id = drivenId(), k = (id && kit(id)) || {}, spec = s.spec, two = spec?.kind === 'two-wheel' ? spec.tuning : null, T = two || V;
    let b = base.get(T); if (!b) base.set(T, b = two ? { accel: T.accel, topSpeed: T.topSpeed, grip: T.grip } : { torqueTable: T.torqueTable.map(r => r.slice()), redline: T.redline, shiftUpRpm: T.shiftUpRpm, mu0f: T.mu0f, mu0r: T.mu0r });
    const e = k.engine || 0, t = k.tyres || 0;
    if (two) { T.accel = b.accel * POWER[e]; T.topSpeed = b.topSpeed * REVS[e]; T.grip = b.grip * GRIP[t]; }
    else { T.torqueTable = b.torqueTable.map(([r, n]) => [r * REVS[e], n * POWER[e]]); T.redline = b.redline * REVS[e]; if (b.shiftUpRpm) T.shiftUpRpm = b.shiftUpRpm * REVS[e]; T.mu0f = b.mu0f * GRIP[t]; T.mu0r = b.mu0r * GRIP[t]; }
    G.mods.motors?.tune?.({ ...NITRO[k.nitro || 0], ...(spec?.nitro || {}) });
    if (id && has(id)) { mine.current = id; G.dirty(); }
  }

  function own(id, extra = {}) { mine.cars[id] = { paint: null, engine: 0, tyres: 0, nitro: 0, horn: 'horn', horns: ['horn'], ...extra }; wear(id); G.dirty(); }
  function buy(id, { paint = null } = {}) {
    const c = byId.get(id); if (!c || has(id)) return false; if (c.secret && !mine.secret) return false;
    if (c.price && !G.spend(c.price, c.name)) return false;
    own(id, { paint }); mine.current = id; noise('buy'); say(`${c.name} is yours. No returns.`, { tone: 'good' }); G.emit('bought', { id, price: c.price });
    if (!mine.secret && Object.keys(mine.cars).length >= 6) reveal(); return true;
  }
  function reveal() { if (mine.secret) return; mine.secret = true; G.dirty(); noise('honk'); say('Something hissed at the car lot. Check the Garage app.', { tone: 'good', ms: 5200 }); }
  function paint(id, colour, { free = false } = {}) {
    const c = byId.get(id), k = kit(id); if (!k || !c || c.plain || k.paint === colour) return false;
    if (!free && !G.spend(paintPrice(c), 'Paint job')) return false; k.paint = colour; wear(id); G.dirty(); noise('whoosh'); return true;
  }
  function upgrade(id, part) {
    const c = byId.get(id), k = kit(id); if (!k || !PARTS[part] || (k[part] || 0) >= 3) return false;
    if (!G.spend(partPrice(c, part, k[part] || 0), `${c.name}: ${PARTS[part].name.toLowerCase()}`)) return false;
    k[part] = (k[part] || 0) + 1; G.dirty(); noise('buy'); if (drivenId() === id) fit(); return true;
  }
  function horn(id, name) {
    const k = kit(id), h = HORNS.find(x => x.id === name); if (!k || !h) return false; k.horns ||= ['horn'];
    if (!k.horns.includes(name)) { if (!G.spend(h.price, h.name)) return false; k.horns.push(name); noise('buy'); }
    k.horn = name; G.dirty(); toot(name); return true;
  }
  function toot(name) {
    if (name === 'goose') { noise('honk', { vol: 1 }); G.after(0.32, () => noise('honk', { vol: 0.9, rate: 0.85 })); }
    else if (name === 'horse') noise('neigh', { vol: 1 });
    else if (name === 'ferry') { noise('horn', { vol: 1, rate: 0.27 }); G.after(0.5, () => noise('horn', { vol: 0.9, rate: 0.25 })); }
    else if (name === 'organ') for (const [t, r] of TUNE) t ? setTimeout(() => noise('horn', { vol: 0.55, rate: r * 1.2 }), t * 1000) : noise('horn', { vol: 0.55, rate: r * 1.2 });
    else noise('horn', { vol: 0.8 });
  }

  function kerb(ahead = 11) {
    const w = G.city.world, m = G.me; let best = null;
    for (const [f, r] of [[ahead, 0], [ahead, 5], [ahead, -5], [ahead * 1.4, 0], [ahead * 1.9, 0], [ahead * 2.5, 0], [-ahead, 0], [-ahead * 1.6, 0], [0, 7], [0, -7]]) {
      const x = m.x + Math.sin(m.yaw) * f + Math.cos(m.yaw) * r, z = m.z - Math.cos(m.yaw) * f + Math.sin(m.yaw) * r, p = w.nearestRoadPoint?.(x, z); if (!p) continue;
      const yaw = p.heading ?? m.yaw, busy = clear(p.x, p.z, yaw), far = Math.hypot(p.x - m.x, p.z - m.z), cost = Math.abs(far - ahead) + (busy < 5.5 ? 40 : 0) + (far < 4.5 ? 60 : 0);
      if (!best || cost < best.cost) best = { x: p.x, z: p.z, yaw, cost };
    }
    return best || { x: m.x, z: m.z, yaw: m.yaw };
  }
  function clear(x, z, yaw) {
    let d = 99;
    for (const o of G.life?.traffic?.list || []) d = Math.min(d, Math.hypot(o.x - x, o.z - z)); for (const o of G.mods.motors?.cars || []) d = Math.min(d, Math.hypot(o.x - x, o.z - z)); return d;
  }

  async function call(id = mine.current, { quiet = false } = {}) {
    const M = G.mods.motors, c = byId.get(id); if (!c || !has(id) || calling || !M?.swap) return false;
    if (G.busy && G.busy !== 'garage') { say('Not now. You are in the middle of something stupid.', { tone: 'bad' }); return false; }
    if (G.me.inside) { say('The valet will not come indoors. Again.', { tone: 'bad' }); return false; }
    if (G.me.car && Math.abs(G.me.speed) > 3) { say('Stop the car first. He is a valet, not a stuntman.', { tone: 'bad' }); return false; }
    calling = id; wear(id);
    try {
      if (G.me.car) { await M.swap(id); fit(); noise('engine-start', { vol: 0.8 }); return true; }
      const p = kerb(), spot = G.there(p.x, p.z); let body = null;
      if (!quiet) say(`Valet is bringing the ${c.name}.`, { ms: 2400 });
      const far = M.place?.(45, 90, true); if (far && M.spawn && !c.plain) try { body = M.spawn(id, { ...far, speed: 9 }); } catch {}
      if (body) { body.follow?.(spot, { speed: 13 }); for (let t = 0; t < 9; t += 0.25) { await G.wait(0.25); if (!body.spot || G.dist(spot) > 60 || Math.hypot(G.here(body.spot).x - G.here(spot).x, G.here(body.spot).z - G.here(spot).z) < 7) break; } body.free?.(); }
      else await G.wait(quiet ? 0.05 : 1.1);
      const ok = await M.swap(id, { at: spot, yaw: p.yaw }); if (ok === false) return false; fit(); mine.current = id; G.dirty();
      noise('horn', { at: spot, vol: 0.6 }); G.mods.ui?.map?.mark?.('garage-car', { spot, icon: 'car', colour: '#f3b62c', label: `Your ${c.name}` }); G.after(40, () => G.mods.ui?.map?.mark?.('garage-car', null));
      if (!quiet) say(['He moved your seat. All the way back.', 'He ate something in it.', 'The radio is on polka now.', 'Do not check the mileage.'][Math.floor(Math.random() * 4)], { ms: 3000, soft: true }); return true;
    } catch (e) { console.error('garage call', e); return false; } finally { calling = null; }
  }

  async function whip(id) {
    const M = G.mods.motors; if (!byId.has(id) || !M?.swap) return false; if (!has(id)) own(id); wear(id); await G.mods.ui?.fade?.(true, .25);
    try { const p = kerb(6); await M.swap(id, { at: G.there(p.x, p.z), yaw: p.yaw }); mine.current = id; if (!G.state.drive) await G.host.enterDrive(); fit(); G.dirty(); return true; } finally { G.mods.ui?.fade?.(false, .4); }
  }

  async function open(id) {
    if (shop?.on) return; const kitFile = await import('./garage-shop.js'); shop ||= kitFile.createShop(G, api); return shop.open(id || (has(DREAM) ? mine.current : DREAM));
  }

  const QUIET = { move() {}, vol() {}, stop() {} }; let wail = null, bar = null;
  const cop = () => { const u = G.me.car && G.session?.rig?.carGroup?.userData; return u?.siren ? u : null; };
  function siren(on) { bar?.siren(false); bar = null; wail?.stop?.(); wail = null; const u = on && cop(); if (!u) return; bar = u; u.siren(true); wail = G.mods.sound?.loop?.('siren', { vol: 0.35 }) || QUIET; G.emit('siren', { on: true }); }
  function hookHorn() {
    const s = G.mods.sound; if (!s?.loop || s.garaged) return; const loop = s.loop; s.garaged = true;
    s.loop = (name, o) => { if (name === 'horn' && cop()) { siren(!wail); return QUIET; } const h = name === 'horn' && G.me.car && kit(drivenId())?.horn; if (!h || h === 'horn') return loop.call(s, name, o); toot(h); return QUIET; };
  }
  G.on('ready', () => { hookHorn(); G.mods.ui?.phone?.app?.('garage', { name: 'Garage', icon: 'wrench', colour: '#1d62c4', order: 4, instead: () => open() }); });
  const dream = () => { const c = byId.get(DREAM); return has(DREAM) ? null : { id: DREAM, name: c.name, price: c.price, cash: G.cash, part: Math.max(0, Math.min(1, G.cash / c.price)) }; };
  G.on('cash', e => {
    const d = e.n > 0 && dream(); if (!d) return; let n = mine.nudge || 0; while (n < NUDGES.length && d.part >= NUDGES[n][0]) n++;
    if (n === (mine.nudge || 0)) return; mine.nudge = n; G.dirty(); const talk = () => { if (G.busy) return void G.after(4, talk); say(NUDGES[n - 1][1], { tone: 'good', ms: 4600, soft: NUDGES[n - 1][0] < 1 }); }; G.after(3, talk);
  });
  G.on('swap', () => { rig = null; });
  G.on('horn', e => { if (e?.on === false || mine.secret) return; if (G.dist(LAGOON) < 70 && G.time - honked < 12) mine.honks++; else mine.honks = G.dist(LAGOON) < 70 ? 1 : 0; honked = G.time; if (mine.honks >= 3) reveal(); });
  G.on('play', () => { if (mine.current && has(mine.current) && !told) { told = 1; G.after(3, () => { if (!G.me.car && !G.busy) say(`Your ${byId.get(mine.current).name} is in the Garage app.`, { ms: 3600, soft: true }); }); } });
  for (const id of Object.keys(mine.cars)) if (byId.has(id)) wear(id); else delete mine.cars[id];

  const api = {
    lot, stock: byId, parts: PARTS, horns: HORNS, partPrice, paintPrice, kerb, open, buy, call, whip, paint, upgrade, horn, toot, siren, reveal, fit, wear,
    owned: () => Object.keys(mine.cars), has, kit, gift(id, o) { if (!byId.has(id) || has(id)) return false; own(id, o); return true; }, close: () => shop?.close(),
    get dream() { return dream(); }, get current() { return mine.current; }, get driving() { return drivenId(); }, get on() { return !!shop?.on; }, get shop() { return shop; },
    update() { const v = G.session?.vehicle; if (v && v !== rig) { rig = v; fit(); } if (wail && cop() !== bar) siren(false); shop?.update?.(); },
  };
  return api;
}

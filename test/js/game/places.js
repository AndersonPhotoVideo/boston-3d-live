import { PLACES } from '../inside/places.js';
import { createShops } from './places-shops.js';
import { createCloset } from './places-wear.js';
import { BAR_LOOK } from './places-bars.js';
import { GREEN_LOOK } from './places-green.js';
import { KEY_LOOK } from './places-key.js';

const LOOK = { joes: ['heart', '#e8489a'], joes2: ['heart', '#e8489a'], sullys: ['star', '#1f7a4a'], lou: ['gun', '#e0ad1f'], threads: ['star', '#17171a'], nana: ['heart', '#8a2f24'], prof: ['nitro', '#2aa7b8'], club: ['star', '#a02fd8'], barber: ['star', '#1f3f7a'], mikes: ['heart', '#1e3f9a'], modern: ['heart', '#b3261c'], sigari: ['star', '#7a4a22'], giacomos: ['heart', '#8a4a22'], ...BAR_LOOK, ...GREEN_LOOK, ...KEY_LOOK };

export function create(G) {
  const inside = G.host.inside, guns = G.host.guns, sound = (n, o) => G.mods.sound?.play?.(n, o), ui = () => G.mods.ui;
  const arms = G.keep('arms', { own: [0, 0, 0], clip: [32, 15, 6], spare: [0, 0, 0] }), seen = G.keep('visits', {});
  const P = { arms, now: null, spot: null, busy: false };
  let last = null, offered = '', tick = 0, free = false;

  const rule = {
    has: i => !!arms.own[i], spare: i => arms.spare[i], clip: i => arms.clip[i],
    draw(i, mag) { const left = guns.ammo[i] || 0, n = Math.min(mag - left, arms.spare[i]); arms.spare[i] -= n; arms.clip[i] = left + n; G.dirty(); return left + n; },
    none() { ui()?.toast?.("You own no guns. Lucky Lou's can fix that.", { icon: 'gun', tone: 'bad' }); },
    empty() { sound('deny'); ui()?.toast?.('Out of ammo. Lou sells more.', { icon: 'gun', tone: 'bad' }); },
  };
  const saveClips = () => { if (!free) arms.own.forEach((o, i) => { if (o) arms.clip[i] = guns.ammo[i]; }); };
  function arm(i, rounds = 0) { const first = !arms.own[i]; saveClips(); arms.own[i] = 1; if (first) arms.clip[i] = guns.guns[i].mag; arms.spare[i] += rounds; G.dirty(); if (!free) guns.rule(rule); return first; }
  function law(on) { free = !on; guns.rule(on ? rule : null); }

  const by = id => PLACES.find(p => p.id === id);
  function at(id) {
    const p = by(id); if (!p) return null; const d = Object.values(p.doors)[0], a = d.yaw * Math.PI / 180;
    return { k: p.home, x: d.x + Math.sin(a) * 1.7, z: d.z - Math.cos(a) * 1.7, yaw: a + Math.PI };
  }
  const nearest = ids => ids.map(at).filter(Boolean).sort((a, b) => G.dist(a) - G.dist(b))[0] || null;

  const closet = createCloset(G, P), shops = createShops(G, Object.assign(P, { arm, sound, ui, closet, at, inside }));

  async function use(act) {
    if (P.busy || !P.now) return; const fn = shops.act(P.now.id, act.id); if (!fn || !G.claim('places')) return;
    P.busy = true; P.spot = act; ui()?.prompt?.('place', null); offered = '';
    try { await fn(); } catch (e) { console.error('place ' + P.now?.id, e); } finally { P.busy = false; G.release('places'); }
  }
  const open = async id => { const p = by(id); if (!p) return false; if (G.me.car) G.host.setDrive?.(false); if (P.now?.id === id) return true; await G.host.visit(id); return !!inside.on; };

  function arrive(p) {
    if(p.id==='sullys' && G.mods.story?.save.done.doorsclosing){
      const k=inside.on.kit
      k.folk=k.folk.filter(a=>a.id!=='kevin')
      k.acts=k.acts.filter(a=>a.id!=='kevin')
      inside.crowd.show(inside.on)
    }
    P.now = p; seen[p.id] = (seen[p.id] || 0) + 1; G.dirty(); G.emit('enter', { id: p.id, label: p.label, shop: !!p.shop, first: seen[p.id] === 1 }); sound('door', { vol: .7 });
    shops.greet(p, seen[p.id]);
  }
  function depart(p) { P.now = null; ui()?.prompt?.('place', null); offered = ''; shops.bye(p); G.emit('leave', { id: p.id, label: p.label, shop: !!p.shop }); sound('door', { vol: .5 }); }

  function offer() {
    const kit = inside.on?.kit, f = inside.feet; let best = null, close = 9;
    if (kit?.acts && !P.busy && !inside.busy && !G.paused && !G.busy) for (const a of kit.acts) { const d = Math.hypot(f.x - a.p[0], f.z - a.p[2]) / a.r; if (d < 1 && d < close && Math.abs(f.y - a.p[1]) < 1.4) { close = d; best = a; } }
    P.near = best; const label = best ? shops.label(P.now?.id, best) : '', key = best ? P.now?.id + best.id + label : '';
    if (key === offered) return; offered = key;
    ui()?.prompt?.('place', best ? { label, near: .3, icon: best.icon || 'speech', run: () => use(best) } : null);
  }
  if (!ui()) addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && P.near) use(P.near); });

  function marks() { const map = ui()?.map; if (!map?.mark) return; for (const p of PLACES) if (p.shop) { const [icon, colour] = LOOK[p.id] || ['pin', '#5c4a3a']; map.mark('place-' + p.id, { spot: at(p.id), icon, colour, label: p.label, sub: p.street }); } }

  G.on('ready', () => { marks(); closet.load(); });
  G.on('explore', () => law(false)); G.on('play', () => law(true));
  addEventListener('pagehide', saveClips);
  law(true);

  return {
    at: id => at(id) || nearest([id]), open, use: id => { const a = inside.on?.kit.acts?.find(q => q.id === id); return a ? use(a) : null; }, arm, owns: i => !!arms.own[i], arms, closet, shops, nearest, get now() { return P.now?.id || null; }, get near() { return P.near?.id || null; }, list: PLACES,
    update(dt) {
      const p = inside.on?.place || null;
      if (p !== last) { if (last) depart(last); last = p; if (p) arrive(p); }
      if ((tick -= dt) <= 0) { tick = .12; if (p) offer(); else if (offered) { offered = ''; ui()?.prompt?.('place', null); } if (guns.now >= 0 && !G.state.gunner) saveClips(); }
      shops.tick(dt);
      closet.update(dt);
    },
  };
}

import { FOLK } from './chaos-lines.js';
import { CLIPS } from './talk-clips.js';

const { hypot, min, max, sin, cos, PI, random, atan2 } = Math;

export const memory = G => G.keep('folk', {});
export function remember(G, id, did, more = {}) { memory(G)[id] = { did, at: G.stats.played || 0, met: 0, ...more }; G.dirty(); }

export function scene(K, e, { at, leash = 34, limit = 175 } = {}) {
  const G = K.G, cast = [], waits = []; let main = null, met = false, over = false, dead = false, tail = 0, home = at, brisk = false; e.max = limit;
  const ui = () => G.mods.ui, here = () => { const h = G.here(home); return { x: h.x, z: h.z, h: (home.yaw || 0) + (h.turn || 0) }; };
  const S = {
    cast, get met() { return met; }, get dead() { return dead; }, anchor(spot) { home = spot; },
    at(f, l = 0) { const o = here(); return { x: o.x + sin(o.h) * f + cos(o.h) * l, z: o.z - cos(o.h) * f + sin(o.h) * l, h: o.h }; },
    spot(f, l = 0) { const p = S.at(f, l); return G.there(p.x, p.z); },
    open(f, l = 0, r = .35) { for (let q = 0; q < 6; q++) for (let i = 0; i < (q ? 8 : 1); i++) { const a = i / 8 * PI * 2, d = q * .5, p = S.at(f + cos(a) * d, l + sin(a) * d); if (K.free(p.x, p.z, r)) return p; } return S.at(f, l); },
    person(id, f, l, turn = 0, o = {}) { const p = o.exact ? S.at(f, l) : S.open(f, l), q = FOLK[id], a = K.person({ like: q.like || 'local', key: 'folk-' + id, fig: q.fig, top: q.top, low: q.low, hair: q.hair, name: q.name, size: q.size || 1, hold: q.hold }, p.x, p.z, p.h + turn, { hp: 70, ...o }); if (!a) return null; G.mods.talk?.voice?.need?.(CLIPS[id + '.' + Object.keys(q.says)[0]]); a.id_ = id; a.fade = 0; cast.push(a); main ||= a; return a; },
    far: (a, b = G.me) => a ? hypot(a.x - b.x, a.z - b.z) : 1e9,
    until: (fn, most = 1e9) => new Promise(ok => waits.push({ fn, t: most, ok })),
    pause: s => S.until(() => false, s),
    say(a, key, { over: talkOver = false } = {}) { if (!a || a.freed || a.gone || a.down) return S.pause(.1); if (K.speaker && !(brisk && K.speaker === a)) return S.until(() => !K.speaker, 5).then(() => S.say(a, key, { over: talkOver })); brisk = false; const id = a.id_, q = K.say(a, FOLK[id].says[key], { who: id, clip: CLIPS[id + '.' + key] || null, must: true }); if (!q) return S.pause(.6); return talkOver ? Promise.resolve() : S.until(() => q.out || q.t <= .05).then(() => S.pause(.12)); },
    async reply(options, secs = 10) { K.prompt(null); const n = await (ui()?.reply?.(options, { secs }) ?? Promise.resolve(-1)); await S.until(() => true); brisk = n >= 0; return n; },
    async meet(a, { near = 15, label = 'Talk', icon = 'action', reach = 4.2 } = {}) {
      main = a; await S.until(() => S.far(a) < near && !G.mods.talk?.now); a.face?.('you'); a.watch?.('you'); let hail = 0, go = false, last = -99, n = 0;
      await S.until(() => { if (S.far(a) < near && n < 2 && (e.t > 4 || G.mods.talk?.voice?.here?.(CLIPS[a.id_ + '.hail']) !== false) && e.t - last > 13) { last = e.t; n++; S.say(a, 'hail', { over: true }); a.play?.('wave'); } if (n && S.far(a) > near + 20) { S.quit(); return false; } return go || K.offer(a, reach, label, icon, () => { go = brisk = true; }) && go; }); K.prompt(null); met = true; K.scene = S;
    },
    quit() { over = true; tail = 1.2; }, leave(a, f = 34, l = 0, speed = 1.7) { if (a && !a.freed && !a.down) { a.face(null); a.watch(null); a.to(S.spot(f, l), { speed }); } },
    pay(n, why) { K.win(n, why, n > 0 ? 40 : 0); K.sound('coin', null, { vol: .5 }); }, remember: (id, did, more) => remember(G, id, did, more),
    async stay(a, key = 'no') { await S.say(a, key); S.quit(); },
  };
  const kill = () => { dead = true; waits.length = 0; ui()?.reply?.(null); K.prompt(null); };
  K.own({ quiet: true, sound: true, free: () => { kill(); if (K.scene === S) K.scene = null; } });
  K.listen('struck', o => { const a = o?.actor; if (over || dead || o.by !== 'you' || !cast.includes(a) || a.brawl_) return; kill(); over = true; tail = 3; if (!a.down) { S.say(a, FOLK[a.id_].says.hurt ? 'hurt' : 'no', { over: true }); } for (const c of cast) if (!c.freed && !c.down) { const d = S.far(c) || 1; c.face(null); c.steer_ = null; c.to(G.there(c.x + (c.x - G.me.x) / d * 30, c.z + (c.z - G.me.z) / d * 30), { speed: 3.8 }); } });
  S.run = flow => { flow(S).then(() => { if (!over) { over = true; tail = 1.5; } }, err => { console.error('chaos ' + e.id, err); over = true; tail = 0; }); return S.step; };
  S.step = dt => {
    for (const a of cast) if (a.fade < 1 && !a.freed) a.fade = min(1, a.fade + dt * 1.8);
    if (!dead) for (const w of [...waits]) { w.t -= dt; let ok = false; try { ok = w.fn(dt); } catch (err) { console.error('chaos ' + e.id, err); ok = true; } if (ok || w.t <= 0) { const i = waits.indexOf(w); if (i >= 0) waits.splice(i, 1); w.ok(!!ok); } }
    S.tick?.(dt); if (!over && met && main && S.far(main) > leash) { ui()?.reply?.(null); K.prompt(null); S.onLeave?.(); over = true; tail = .5; waits.length = 0; dead = true; }
    if (over) { tail -= dt; if (tail <= 0 && !K.says) return true; } return false;
  };
  return S;
}
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const toward = o => ({ get x() { return o.x; }, get z() { return o.z; } });
export const turnTo = (a, b) => atan2(b.x - a.x, -(b.z - a.z));

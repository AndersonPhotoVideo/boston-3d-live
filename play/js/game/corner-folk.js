import { TALK } from './corner-folk-lines.js';
import { CORNER } from './talk-cast.js';
import { LOOKS } from './corner-folk-wear.js';
import { createSets } from './corner-folk-sets.js';
import { FIT } from './corner-folk-acts.js';

const { min, abs, sin, cos, hypot, exp, random } = Math;
const block = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export const CORNERS = {
  ray: { at: { k: 'civic', x: -299.63, z: 465.26 }, yaw: 2.225, base: 'folkWall', seat: .045, toes: 1.05, solid: [block(-.30, -.55, .30, .15)] },
  gloria: { at: { k: 'common', x: 170.2, z: -8.3 }, yaw: 2.17, base: 'folkBench', seat: .435, solid: [block(-.76, -.25, .76, .30)] },
  sal: { at: { k: 'common', x: 240, z: -97 }, yaw: 2.22, base: 'folkSign', solid: [block(-.24, -.2, .24, .2)] },
  margie: { at: { k: 'backbay', x: 54.1, z: 58.5 }, yaw: -1.67, base: 'folkSweep', fit: 'pole', solid: [block(-.24, -.2, .24, .2)] },
  vinnie: { at: { k: 'chinatown', x: 292.5, z: -363.1 }, yaw: -1.165, base: 'idle', say: 'talk', solid: [block(-.24, -.2, .24, .2), block(-1.52, -.42, -.44, .20)] },
  coach: { at: { k: 'zakim', x: 130.8, z: 333.6 }, yaw: 2.518, base: 'folkCrate', seat: .295, solid: [block(-.28, -.42, .28, .22)] },
  bev: { at: { k: 'cambridgeport', x: 248.4, z: -764.8 }, yaw: -2.46, base: 'folkList', solid: [block(-.24, -.2, .24, .2)] },
  teddy: { at: { k: 'backbay', x: -887.1, z: -337.5 }, yaw: -1.64, base: 'folkMeasure', fit: 'upright', solid: [block(-.24, -.34, .30, .2)] },
  lorraine: { at: { k: 'chinatown', x: -37.6, z: -249.7 }, yaw: 1.935, base: 'folkConduct', fit: 'baton', solid: [block(-.24, -.2, .24, .2), block(-.20, -.84, .20, -.44)] },
  walt: { at: { k: 'zakim', x: 179.2, z: 165.6 }, yaw: 0.867, base: 'folkHand', seat: .045, solid: [block(-.30, -.50, .30, .15), block(-1.3, .16, 1.3, .74)] },
};

const shuffled = n => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const building = n => Array.from({ length: n }, (_, i) => [i + random() * 5, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);

export function create(G) {
  const SPAWN = G.mobile ? 62 : 90, kept = G.keep('corner', { met: {} }), bags = new Map(), folk = Object.entries(CORNERS).map(([id, c]) => ({ id, ...c, talk: TALK[id], actor: null, set: null, rings: new Map(), d: 1e9, due: '', open: true, car: true, clear: 0, next: 0, shown: 0, gone: 0, key: '', away: false, hush: {} }));
  let sets = null, beat = 0, live = 0, shots = 0, stars = 0; const talk = () => G.mods.talk, cast = () => G.mods.cast;

  function line(f, kind) {
    const all = f.talk[kind], said = talk().voice?.allowed() ? all.filter(t => CORNER[f.id].has(t)) : [], text = said.length > 1 ? said : [...said, ...all.filter(t => !said.includes(t))], name = f.id + kind + said.length; let b = bags.get(name); if (!b) bags.set(name, b = { order: [], past: [] });
    if (!b.order.length) { const first = kind === 'pass' && !kept.met[f.id]; b.order = first ? building(text.length) : shuffled(text.length); if (said.length === 1) b.order.unshift(b.order.splice(b.order.indexOf(0), 1)[0]); if (kind === 'pass') kept.met[f.id] = 1; const old = b.past.slice(-min(5, text.length >> 1)); while (old.includes(b.order[0])) b.order.push(b.order.shift()); }
    return { i: b.order[0], text: text[b.order[0]], take() { b.past.push(b.order.shift()); if (b.past.length > 20) b.past.shift(); } };
  }
  function speak(f, kind) {
    const t = talk(), a = f.actor; if (!t || !a || a.down || a.body || a.hidden || t.quiet?.()) return false; const n = t.now; if (n && n.rank > 3 && n.tag !== 'corner') return false;
    const q = line(f, kind), voiced = CORNER[f.id].get(q.text), key = `corner:${f.id}:${kind}:${f.talk[kind].indexOf(q.text)}`, who = { o: { id: f.id }, cls: '', at: p => { p.x = a.x; p.z = a.z; p.y = a.y + (a.sit > .5 ? a.height * .53 + a.seat : a.height) * (a.body ? .5 : 1) + .14; }, there: () => !a.freed };
    if (!t.start({ key, tag: 'corner', turns: [{ cls: '', text: q.text, clip: voiced?.clip || null, voice: f.id, cues: voiced?.cues }] }, [who], { why: 'corner ' + kind, near: true, always: true })) return false;
    q.take(); f.key = key; f.next = G.time + 11; f.due = ''; if (f.say) a.play(f.say); return true;
  }
  const ask = (f, kind, rest = 5) => { if (f.hush[kind] > G.time) return; f.hush[kind] = G.time + rest; f.due = kind; f.dueTo = G.time + 2.5; };

  function rings(f, on) {
    const w = G.city.world; if (!w.addObstacle) return; let r = f.rings.get(w);
    if (!r) { if (!on) return; const h = G.here(f.at), y = f.yaw + h.turn, c = cos(y), s = sin(y); r = f.solid.map(q => w.addObstacle(q.map(([x, z]) => [h.x + x * c - z * s, h.z + x * s + z * c]))); f.rings.set(w, r); }
    r.forEach((o, i) => { o.broken = i ? !f.actor : !on || !!G.me.car; }); f.rolling = !!G.me.car;
  }
  function raise(f) {
    const C = cast(); if (!C) return; sets ||= createSets(G);
    const a = f.actor = C.spawn('folk-' + f.id, { spot: f.at, yaw: f.yaw }), play = a.play; a.play = (name, o) => name === 'hurt' && !a.body && f.base !== 'idle' && !f.away ? (a.flinch = .001, Promise.resolve(true)) : play.call(a, name, o);
    a.hidden = true; a.fade = 0; a.toe = .12; a.telling = 0; if (f.seat) { a.seat = f.seat; a.kneeUp = 2; } a.play(f.base); f.shown = 0; f.away = false; f.key = ''; f.due = ''; f.open = f.car = true;
    a.placement = (d, o) => { const M = C.people.W?.measure(a.fig); if (!M || a.body || f.away) return; if (f.toes && a.sit > .9) FIT.toes(a, d, o, M, 1, f.toes); if (f.fit) FIT[f.fit](a, d, o, M); };
    f.set = sets.mesh(f.id); f.set.visible = false; f.pin = G.pin(f.set, f.at, { yaw: f.yaw }); live++; talk()?.voice?.need([...CORNER[f.id].values()][0].clip);
  }
  function lower(f) { f.actor?.free(); f.pin?.free(); f.actor = f.set = f.pin = null; rings(f, false); live--; }

  function knocked(f) {
    const a = f.actor; if (a.body && !f.away) { f.away = true; a.kneeUp = 0; a.base = 'idle'; a.sitTo = 0; rings(f, false); if (!a.down) { f.hush.hit = 0; ask(f, 'hit', 4); f.dueTo = G.time + 7; } return; }
    if (f.away && !a.body && !a.down && !a.act && !a.way && !f.back) { f.back = true; a.to(f.at, { speed: 1.05, stop: .12, face: null }).then(() => { f.back = false; if (a.freed || a.body || a.down || !f.actor) return; if (G.dist(f.at) > 1e4 || hypot(a.x - G.here(f.at).x, a.z - G.here(f.at).z) > .5) return; a.place(f.at, f.yaw); f.away = false; if (f.seat) a.kneeUp = 2; a.play(f.base); rings(f, true); }); }
  }
  function tick(f, dt) {
    const a = f.actor, h = G.here(f.at), t = talk();
    if (a.hidden) { const W = cast().people.W, key = a.def.wear + '|' + a.def.fig; if (!W?.ready?.(key)) return; a.hidden = false; f.set.visible = true; rings(f, true); }
    if (f.rolling !== !!G.me.car) rings(f, !f.away);
    if (a.fade < 1) a.fade = min(1, a.fade + dt * 2.5);
    if (a.flinch > 0) a.flinch = a.flinch > .6 ? 0 : a.flinch + dt;
    const d = f.d = hypot(a.x - G.me.x, a.z - G.me.z), v = abs(G.me.speed), on = !!f.key && t?.now?.key === f.key; a.mouthing = on; a.telling += ((on ? 1 : 0) - a.telling) * (1 - exp(-dt * 6)); if (!on && f.key) { f.key = ''; if (f.say && a.base === f.say) a.play(f.base); }
    a.watch(d < 9 || on ? 'you' : null); knocked(f); if (a.down || G.me.inside || !G.me.free) return;
    const law = (G.mods.law?.level || 0) > 0;
    const seen = sin(G.me.yaw) * (a.x - G.me.x) - cos(G.me.yaw) * (a.z - G.me.z) > d * .5;
    if (G.me.car) { f.open = true; if (d > 27) f.car = true; else if (f.car && seen && d < 24 && v < 14) { f.car = false; f.due = law ? 'law' : 'drive'; f.dueTo = G.time + 2; } }
    else {
      f.car = true; if (d > 9) { f.open = true; if (f.due === 'pass') f.due = ''; } else if (d < 6.5 && f.open) { f.open = false; f.due = law ? 'law' : 'pass'; f.dueTo = 1e9; } else if (d < 4.5 && !f.due && !on && G.time > f.next && !f.away) { f.due = 'pass'; f.dueTo = 1e9; }
      if (d < .95 && v > .5 && !f.away && !a.body) ask(f, 'bump', 7);
    }
    if (f.due) { if (G.time > f.dueTo || d > 30) f.due = ''; else if (seen && (!on || f.due !== 'pass')) speak(f, f.due); }
  }

  const reach = (kind, far, rest) => { for (const f of folk) if (f.actor && f.d < far && !f.actor.down) ask(f, kind, rest); };
  G.on('struck', e => { const f = e?.actor && folk.find(q => q.actor === e.actor); if (f && !e.down) { G.after(f.actor.body ? .1 : .25, () => { if (f.actor) { ask(f, 'hit', 2.5); } }); } });
  G.on('stars', e => { const n = e?.n || 0; if (n > stars) G.after(1.4, () => reach('law', 17, 9)); stars = n; });
  G.on('horn', e => { if (e?.on) G.after(.4, () => { const f = folk.find(q => q.id === 'lorraine'); if (f?.actor && f.d < 18) ask(f, 'drive', 6); }); });
  G.on('home', () => { for (const f of folk) if (f.actor) { for (const r of f.rings.values()) for (const o of r) o.broken = true; if (!f.actor.hidden && !f.away) rings(f, true); } });
  for (const e of ['quit', 'explore']) G.on(e, () => { for (const f of folk) if (f.actor) lower(f); });

  return {
    spares: () => new G.T.Mesh(new G.T.BufferGeometry(), (sets ||= createSets(G)).material()),
    folk, CORNERS, LOOKS, lines: TALK, get live() { return live; }, speak, raise, lower,
    update(dt) {
      if ((beat -= dt) <= 0) { beat = .3; const play = (G.mods.ui?.screen || 'play') === 'play'; for (const f of folk) { const d = G.dist(f.at); if (!f.actor) { f.d = d; if (play && d < SPAWN && G.me.free && !G.me.inside && G.time > f.gone) raise(f); } else if (d > SPAWN + 14 && !(f.away && f.d < SPAWN)) { if (f.actor.down) f.gone = G.time + 90; lower(f); } } }
      if (!live) { shots = G.host.guns?.stats?.shots || 0; return; }
      const fired = G.host.guns?.stats?.shots || 0; if (fired > shots) G.after(.3, () => reach('gun', 30, 7)); shots = fired;
      for (const f of folk) if (f.actor) tick(f, dt);
    },
  };
}

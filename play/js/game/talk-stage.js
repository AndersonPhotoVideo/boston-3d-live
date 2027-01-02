import { SCENES } from './talk-scenes.js';
import { WILD_TALKS, suits, figsFor, classFor as classOf } from './talk-cast.js';
import { CLIPS } from './talk-clips.js';
import { toward } from './chaos-scene.js';

const { hypot, min, max, random, sin, cos, abs, atan2 } = Math, FRESH = 150, AGAIN = 1200, HEAR = 11.5;
const TOPS = [0x7a3b2e, 0x2f5d62, 0x54606b, 0x8a8f4a, 0x3d4a63, 0x9c5a3c, 0x6b4a63, 0xc9b78e, 0x33553c, 0xa8443f], LOWS = [0x2b2f36, 0x3a4a63, 0x4a4038, 0x26282c, 0x5a5f66], HAIR = [0x17110d, 0x4a3423, 0x8a5a2a, 0x9a8f80, 0x2a1a12];
const any = a => a[random() * a.length | 0], ang = a => atan2(sin(a), cos(a));

export function createStage(G, talk) {
  const save = G.keep('scenes', { n: {} }), last = new Map(), deeds = new Map(), passed = new Map();
  const lines = [...SCENES, ...WILD_TALKS].map(([id, cast, when, text, own]) => { const [a, b] = cast.split(' '); return { key: 's:' + id, id, tag: 'scene', when, wild: !!when.wild, cast: [a, b], cls: [classOf(a), classOf(b)], turns: text.map((t, i) => ({ cls: classOf(i % 2 ? b : a), text: t, voice: i % 2 ? b : a, clip: own?.[i].clip || CLIPS['s:' + id + '.' + i] || null, cues: own?.[i].cues })) }; });
  let set = null, wait = 7, beat = 0, look = false, stars = 0;

  const done = (name, id) => { deeds.set(name, G.time); if (id) passed.set(id, G.time); };
  const recent = name => G.time - deeds.get(name) < FRESH;
  const night = () => (G.host.tod?.night ?? 0) > .5;
  function fits(l, pair) {
    const w = l.when; if (w.k && !w.k.includes(G.district)) return false; if (w.t === 'night' && !night() || w.t === 'day' && (night() || G.raining) || w.t === 'rain' && !G.raining) return false;
    if (w.deed) { if (w.deed === 'silly' ? !look : w.deed === 'stars' ? !(stars > 0 || recent('stars')) : !recent(w.deed)) return false; if (w.story && !(G.time - passed.get(w.story) < 900)) return false; }
    return !(G.time - last.get(l.id) < AGAIN) && (!pair || pair(l));
  }
  const least_ = list => { const least = min(...list.map(l => save.n[l.id] || 0)); return any(list.filter(l => (save.n[l.id] || 0) === least)); };
  const loaded = l => !l.wild || talk.voice.here(l.turns[0].clip) || void talk.voice.need(l.turns[0].clip);
  function choose(pair) {
    const open = lines.filter(l => fits(l, pair)); if (!open.length) return null; const hot = open.filter(l => l.when.deed && !save.n[l.id]), wild = open.filter(l => l.wild), tame = open.filter(l => !l.wild), from = hot.length ? hot : tame;
    if (wild.length && !hot.length && (!tame.length || random() < (wild.some(l => !save.n[l.id]) ? .7 : .3))) return least_(wild);
    const least = min(...from.map(l => save.n[l.id] || 0)), pool = from.filter(l => (save.n[l.id] || 0) === least), here = pool.filter(l => l.when.k || l.when.deed); return any(here.length && random() < .8 ? here : pool);
  }
  function used(l) { last.set(l.id, G.time); save.n[l.id] = (save.n[l.id] || 0) + 1; G.dirty(); }

  function look_(voice) { const figs = figsFor(voice); return { like: 'local', fig: any(figs), top: any(TOPS), low: any(LOWS), hair: any(HAIR), name: '', size: .97 + random() * .06 }; }
  function place() {
    const g = G.life?.people?.graph, w = G.city.world, K = G.mods.chaos?.kit; if (!g?.edges || !K) return null; const me = G.me, spots = [], fx = sin(me.yaw), fz = -cos(me.yaw);
    for (const e of g.edges) {
      if (e.kind === 1 || e.n < 8) continue; for (let i = e.o + 3; i < e.o + e.n - 3; i += 4) {
        const dx = g.X[i] - me.x, dz = g.Z[i] - me.z, d = hypot(dx, dz); if (d < 20 || d > 46) continue; const f = (dx * fx + dz * fz) / d; if (f < .55) continue; if (d < 30 && K.visible(g.X[i], g.Z[i])) continue; spots.push([abs(d - 30) * .05 + (1 - f) * 3 + random() * .8, i]);
      }
    }
    spots.sort((a, b) => a[0] - b[0]);
    for (const [, i] of spots.slice(0, 14)) {
      const nx = g.NX[i], nz = g.NZ[i], wall = q => { for (let r = .4; r < 3; r += .4) if (w.buildingAt(g.X[i] + nx * (q + Math.sign(q) * r), g.Z[i] + nz * (q + Math.sign(q) * r))) return true; return false; };
      const hi = g.HI[i], lo = g.LO[i], side = wall(hi) ? 1 : wall(lo) ? -1 : 0, wide = hi - lo;
      for (const across of wide > 1.5 ? [.88, 0] : [0]) {
        const reach = .52 * across + .28, q = side > 0 ? hi - reach : side < 0 ? lo + reach : wide > 1.6 ? hi - reach : hi + .5, along = Math.sqrt(1 - across * across), x = g.X[i] + nx * q, z = g.Z[i] + nz * q, tx = -nz * along + nx * across, tz = nx * along + nz * across, ends = [[x - tx * .52, z - tz * .52], [x + tx * .52, z + tz * .52]];
        if (ends.every(([a, b]) => K.free(a, b, .32) && abs(G.ground(a, b) - G.ground(x, z)) < .25) && K.clearSight(me.x, me.z, x, z)) return { ends, h: atan2(tx, -tz) };
      }
    }
    return null;
  }
  function build(only) {
    const line = choose(only === 'wild' ? l => l.wild : null); if (!line) return false; const p = place(); if (!p) return false; const [a, b] = line.cast.map((v, i) => { const o = G.mods.cast?.spawn?.(look_(v), { spot: G.there(...p.ends[i]), yaw: p.h + (i ? Math.PI : 0), solid: false }); if (o) { o.staged = true; o.fade = 0; } return o; });
    if (!a || !b) { a?.free(); b?.free(); return false; } a.face(toward(b)); b.face(toward(a)); talk.voice.need?.(line.turns[0].clip); set = { line, a, b, t: 0, told: false, idle: 0, from: 0, cuts: 0 }; return true;
  }
  function drop() { if (!set) return; set.a.free(); set.b.free(); set = null; }
  function cut(line, turn) { const s = set; if (s?.told && s.line === line && s.cuts < 2) { s.cuts++; s.told = false; s.from = turn; s.t = min(s.t, 25); } }
  const down = s => [s.a, s.b].some(o => o.freed || o.down || o.body);

  function start() {
    const s = set, same = l => l.cls[0] === s.line.cls[0] && l.cls[1] === s.line.cls[1]; const now = !s.from && choose(l => l.when.deed && same(l) && !save.n[l.id]) || s.line;
    const ok = talk.start(now, [talk.mouth(s.a), talk.mouth(s.b)], { why: 'a conversation', near: true, from: s.from }); if (ok) { s.told = true; s.line = now; if (!s.from) used(now); } return ok;
  }
  function pair(a, b, A, B) {
    const fit = (l, p, q) => l.cls[0] === p.cls && l.cls[1] === q.cls && suits(p.fit, l.cast[0]) && suits(q.fit, l.cast[1]); const l = choose(q => (q.when.mate || q.when.deed || q.wild && loaded(q)) && (fit(q, A, B) || fit(q, B, A))); if (!l) return null;
    const ok = talk.start(l, fit(l, A, B) ? [A, B] : [B, A], { why: 'a conversation in passing', near: true }); if (ok) used(l); return ok;
  }

  G.on('steal', () => done('steal')); G.on('wreck', () => done('crash')); G.on('crash', e => { if ((e?.force || 0) > 5) done('crash'); }); G.on('stars', e => { stars = e?.n || 0; if (stars) done('stars'); });
  G.on('story', e => { if (e?.state === 'pass') done('pass', e.id); }); G.on('look', e => { look = talk.silly(e); }); G.on('struck', e => { if (e?.beast?.who === 'goose') done('goose'); });
  G.on('chaos', e => { if (e?.on && set && !set.told) drop(); }); for (const e of ['quit', 'explore']) G.on(e, drop);

  return {
    lines, choose, pair, used, build, drop, cut, shot: () => done('gun'), get set() { return set; }, get near() { return !!set && !set.told && hypot(set.a.x - G.me.x, set.a.z - G.me.z) < 30; }, soon(s = 0) { wait = s; }, get counts() { return save.n; },
    update(dt, open, talking) {
      if (set) {
        const s = set, d = hypot((s.a.x + s.b.x) / 2 - G.me.x, (s.a.z + s.b.z) / 2 - G.me.z); s.t += dt; if (s.a.fade < 1) s.a.fade = s.b.fade = min(1, s.a.fade + dt * 1.6);
        if (d > 62 || G.me.inside || s.told && !talking && (s.idle += dt) > 2 && (d > 24 || s.idle > 40) && !G.mods.chaos?.kit?.visible(s.a.x, s.a.z) || !s.told && s.t > 45 && d > 26) { drop(); wait = s.told ? 12 + random() * 12 : 4; return; }
        if (!s.told && open && !talking && d < HEAR && !down(s) && (loaded(s.line) || s.t > 25)) { const f = ((s.a.x - G.me.x) * sin(G.me.yaw) - (s.a.z - G.me.z) * cos(G.me.yaw)) / max(.1, d); if (f > .1 || d < 5) start(); } return;
      }
      if ((beat -= dt) > 0) return; beat = .5; wait -= .5; if (wait > 0 || !open || G.busy || G.me.car || G.me.inside || !G.me.free || G.mods.chaos?.current || stars > 1) return; wait = build() ? 0 : 3;
    },
  };
}

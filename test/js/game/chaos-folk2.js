import { scene, shuffle, toward, turnTo } from './chaos-scene.js';

const { sin, cos, min, max, hypot, random, PI, abs } = Math;

const sleeper = {
  id: 'sleeper', title: 'Don\'t wake Owen', icon: 'star', weight: 0, foot: true, where: 'Massachusetts Avenue, MIT', at: { k: 'kendall', x: -356, z: 362.9, yaw: -.517, run: 31 },
  start(K, e) {
    const at = sleeper.at, G = K.G, S = scene(K, e, { at, leash: 45 }), W = G.city.world, june = S.person('june', -1.6, 1.2, PI), owen = S.person('owen', 1.2, 0, 0, { solid: false }); if (!june || !owen) return null; owen.play('drunk');
    return S.run(async () => {
      await S.meet(june, { label: 'Whisper' }); await S.say(june, 'ask'); const r = await S.reply(['Which building?', 'Why not wake him?', 'Not my problem']); if (r === 2) return S.stay(june); if (r === 1) await S.say(june, 'wake'); await S.say(june, 'how');
      const goal = S.at(at.run), mark = K.thing('mark', goal.x, goal.z, { up: .05, mid: 0, size: 1.5, dead: true, quiet: true }), z = shuffle(['z1', 'z2', 'z3', 'z4']); let v = 0, t = 0, road = 0, mum = 2, warned = -9, bias = random() < .5 ? -1 : 1, turn = 3, vf = 0, vl = 0, woke = false; june.face(null);
      const safe = await S.until(dt => {
        t += dt; mum -= dt; v += (min(9, abs(G.me.speed)) - v) * min(1, dt * 5); if ((turn -= dt) < 0) { turn = 3 + random() * 2.5; bias = -bias * (.7 + random() * .5); } const h = S.at(0).h, fx = sin(h), fz = -cos(h), dx = owen.x - G.me.x, dz = owen.z - G.me.z, d = hypot(dx, dz) || 1, push = d < 2.4 ? (2.4 - d) * 1.25 : 0, k = 1 - Math.exp(-dt * 2.2);
        const px = fx * .82 - fz * .52 * bias + dx / d * push, pz = fz * .82 + fx * .52 * bias + dz / d * push; vf += (px - vf) * k; vl += (pz - vl) * k; K.steer(owen, owen.x, owen.z, null, vf, vl, 0, 1.9); K.steer(june, S.at(-3).x + (owen.x - S.at(0).x), S.at(-3).z + (owen.z - S.at(0).z), null, 0, 0, 1.3, 2.2);
        const n = W.nearestRoadPoint(owen.x, owen.z), on = n && n.dist < (n.width || 6) / 2 - .2; road = on ? road + dt : max(0, road - dt); if (on && t - warned > 5) { warned = t; S.say(june, 'off', { over: true }); K.sound('horn', owen, { vol: .5 }); } else if (mum < 0 && z.length && !K.says) { mum = 5 + random() * 3; S.say(owen, z.pop(), { over: true }); }
        if (road > 3.2 || d < .55 && v > 3.4) { woke = true; return true; } const g = S.at(at.run); return hypot(owen.x - g.x, owen.z - g.z) < 2.3;
      }, 95); mark.free(); owen.steer_ = null; june.steer_ = null;
      if (woke || !safe) { owen.play('hands'); owen.face('you'); await S.say(owen, 'woke'); owen.face(null); owen.to(S.spot(-40, 0), { speed: 4.6 }); await S.say(june, 'fail'); return; }
      owen.fadeOut = true; S.tick = dt => { if (owen.fade > .02) owen.fade = max(.01, owen.fade - dt * 1.6); else if (!owen.freed) owen.free(); }; K.sound('door', owen, { vol: .5 }); june.face('you'); june.play('cheer'); await S.say(june, 'done'); await S.say(june, 'pay'); S.pay(45, 'Sleepwalker, delivered'); S.remember('owen', 'helped');
    });
  },
};

const cups = {
  id: 'cups', title: 'Three bowls, one clam', icon: 'cash', weight: 0, foot: true, where: 'Quincy Market', at: { k: 'civic', x: 98, z: -26, yaw: PI / 2 },
  start(K, e) {
    const G = K.G, S = scene(K, e, { at: cups.at, leash: 22 }), dom = S.person('dom', .75, 0, PI), ma = S.person('ma', -.1, 1.7, -PI / 2); if (!dom) return null; const T0 = S.at(0), table = K.thing('stall', T0.x, T0.z, { h: T0.h, mid: 0, solid: true, hl: .3, hw: .66, last: 12 }), top = .95, clam = K.thing('clam', T0.x, T0.z, { up: top, mid: 0, dead: true });
    const bowls = [0, 1, 2].map(i => { const p = S.at(0, (i - 1) * .3), b = K.thing('bowl', p.x, p.z, { up: top, mid: 0, dead: true }); return { t: b, slot: i, l: (i - 1) * .3, f: 0, up: 0 }; }); let home = 1, hide = false, sleeve = false; dom.hold?.('');
    S.tick = () => { table.x = S.at(0).x; table.z = S.at(0).z; for (const b of bowls) { const p = S.at(b.f + .08, b.l); b.t.x = p.x; b.t.z = p.z; b.t.up = top + b.up; b.t.y = table.y; } const b = bowls[home], p = S.at(b.f + .05, b.l); clam.x = p.x; clam.z = p.z; clam.up = top + (hide ? -9 : 0); };
    const lift = async (b, s = .7) => { for (let u = 0; u < 1;) { await S.until(dt => (u += dt / .16) >= 1 || true); b.up = min(1, u) * .24; } await S.pause(s); for (let u = 0; u < 1;) { await S.until(dt => (u += dt / .16) >= 1 || true); b.up = (1 - min(1, u)) * .24; } b.up = 0; };
    async function swap(a, b, s) { const la = a.l, lb = b.l; let u = 0; K.sound('whoosh', table, { vol: .18, rate: 1.6 }); await S.until(dt => { u = min(1, u + dt / s); const k = u * u * (3 - 2 * u); a.l = la + (lb - la) * k; b.l = lb + (la - lb) * k; a.f = -sin(k * PI) * .13; b.f = sin(k * PI) * .13; return u >= 1; }, 3); a.l = lb; b.l = la; a.f = b.f = 0; }
    async function round(n, s, palm) { hide = sleeve = false; await lift(bowls[home], .9); for (let i = 0; i < n; i++) { const [a, b] = shuffle(bowls); await swap(a, b, s * (.9 + random() * .25)); if (palm && i === (n >> 1)) { S.say(dom, 'look', { over: true }); hide = sleeve = true; await S.pause(.25); } await S.pause(.05); } }
    const order = () => { const h = K.inMe().h; return [...bowls].sort((a, b) => { const p = S.at(0, a.l), q = S.at(0, b.l); return (p.x - q.x) * cos(h) + (p.z - q.z) * sin(h); }); };
    return S.run(async () => {
      if (ma) ma.face(toward(table)); await S.meet(dom, { label: 'Play' }); if (G.cash < 10) return S.stay(dom, 'broke'); await S.say(dom, 'ask'); let r = await S.reply(['Ten dollars. Go', 'Is this legal?', 'No thanks']); if (r === 2) return S.stay(dom); if (r === 1) { await S.say(dom, 'legal'); if (await S.reply(['Ten dollars. Go', 'No thanks']) !== 0) return S.stay(dom); }
      if (ma) await S.say(ma, 'shill'); if (G.spend(10, 'Three bowls') === false) return S.stay(dom, 'broke'); await S.say(dom, 'go'); let pot = 10;
      for (let k = 0; k < 3; k++) {
        await round([4, 7, 9][k], [.5, .33, .27][k], k === 2); S.say(dom, 'where', { over: true }); r = await S.reply(k === 2 ? ['Left', 'Right', 'Up your sleeve'] : ['Left', 'Middle', 'Right'], 9); const o = order();
        if (k === 2 && r === 2) { dom.play('hands'); await S.say(dom, 'sleeve'); S.pay(80, 'Up his sleeve'); if (ma) await S.say(ma, 'scold'); S.remember('dom', 'helped'); return; }
        const pick = o[k === 2 ? (r === 1 ? 2 : 0) : max(0, r)], right = !hide && r >= 0 && pick === bowls[home]; await lift(pick, .8); if (!right) { if (!hide) await lift(bowls[home], .5); await S.say(dom, 'lose'); if (ma) { ma.face(toward(dom)); dom.face(toward(ma)); dom.watch(null); await S.say(dom, 'thanks'); } return; }
        pot *= 2; K.sound('coin', null, { vol: .5 }); dom.play('shrug'); await S.say(dom, k ? 'win2' : 'win1'); r = await S.reply([`Let it ride`, `Take the $${pot}`]); if (r !== 0) { S.pay(pot, 'Sharp eyes'); await S.say(dom, 'cash'); return; }
      }
    });
  },
};

const busker = {
  id: 'busker', title: 'Two idiots', icon: 'star', weight: 0, foot: true, where: 'Park Street station', at: { k: 'common', x: 249, z: -113, yaw: 0 },
  start(K, e) {
    const G = K.G, S = scene(K, e, { at: busker.at, leash: 18 }), oz = S.person('ozzie', 0, 0, PI); if (!oz) return null; const spots = [[-.62, -.32], [-.68, .22], [-.5, .66]].map(([f, l], i) => { const p = S.at(f, l); return K.thing('bucket', p.x, p.z, { h: random() * 6, mid: 0, size: [1, 1.1, .85][i], dead: true, last: 12 }); }), hp = S.at(-1.35, -.5), hat = K.thing('hat', hp.x, hp.z, { rx: PI, up: .1, mid: 0, dead: true, last: 12 }); oz.sitTo = 0; const crowd = [];
    const more = () => { if (crowd.length > 3) return; const a = [-1.1, 1.0, -1.9, 1.8][crowd.length], p = S.open(.9 + random() * 1.4, a * 1.9), o = K.person({ like: 'local', key: 'fan' + crowd.length, fig: ['f2', 'm4', 'f1', 'm3'][crowd.length], top: [0x8a3a5a, 0x2f5d62, 0xd9a441, 0x54606b][crowd.length], low: 0x2b2f36, hair: 0x2a1a12, name: '' }, p.x + (random() - .5) * 9, p.z + 7, 0, { solid: false }); if (!o) return; o.fade = 0; S.cast.push(o); o.id_ = 'fan'; o.to(G.there(p.x, p.z), { speed: 1.8 }).then(() => { if (!o.freed) { o.face(toward(oz)); o.play('dance'); } }); crowd.push(o); };
    return S.run(async () => {
      await S.meet(oz, { label: 'Listen' }); await S.say(oz, 'ask'); let r = await S.reply(['I\'m in', 'What\'s my cut?', 'I don\'t clap']); if (r === 2) return S.stay(oz); if (r === 1) await S.say(oz, 'cut');
      const N = 18, ring = K.thing('mark', spots[0].x, spots[0].z, { up: .06, mid: 0, size: 2.6, dead: true, quiet: true }); let t = -1.4, beat = 0, gap = .92, hits = 0, miss = 0, done = -1, said = 0, tapped = -9; oz.play('text');
      const clap = () => { if (t - tapped < .22) return; tapped = t; const off = min(abs(t - 0), abs(t - gap)), next = t > gap / 2 ? beat + 1 : beat; K.sound('punch', null, { vol: .35, rate: 2.1 }); if (off < .17 && done !== next) { done = next; hits++; K.confetti(oz.x, oz.y + 1.7, oz.z, 5, [0xffd23c, 0xffffff], { speed: 2.4 }); G.mods.ui?.buzz?.(12); if (hits === 3 && !K.says) S.say(oz, 'good', { over: true }); if (hits % 4 === 0) more(); } else { miss++; if (miss === 2 && !K.says) S.say(oz, 'bad', { over: true }); } };
      await S.until(dt => {
        t += dt; const u = max(0, min(1, t / gap)); ring.x = oz.x + (spots[1].x - oz.x) * .9; ring.z = oz.z + (spots[1].z - oz.z) * .9; ring.size = .75 + (1 - u) * 1.9; K.prompt(!G.me.car && S.far(oz) < 9 ? { label: 'Clap', icon: 'action', run: clap, near: .05 } : null);
        if (t >= gap) { t -= gap; tapped -= gap; beat++; const b = spots[beat % 3]; b.up = .03; K.sound('punch', b, { vol: .75, rate: [.6, .82, .5][beat % 3] }); K.sound('punch', b, { vol: .16, rate: 1.7 }); oz.act || oz.play(beat % 2 ? 'jab' : 'hook'); if (beat === 8) { gap = .78; S.say(oz, 'fast', { over: true }); } else if (beat === 13) gap = .66; } for (const b of spots) b.up = max(0, b.up - dt * .3); return beat >= N;
      }, 40); K.prompt(null); ring.free(); oz.play('idle'); await S.until(() => !K.says, 3); if (hits < 7) { await S.say(oz, 'poor'); return; }
      const tips = 24 + hits * 2; K.sound('coin', hat, { vol: .7 }); for (const c of crowd) if (!c.freed) c.play('cheer'); await S.say(oz, 'end'); r = await S.reply(['Split it', 'You keep it', 'Take the hat']);
      if (r === 2) { hat.free(); S.pay(tips, 'A stolen hat'); S.remember('ozzie', 'wronged', { owe: tips }); S.say(oz, 'grab', { over: true }); oz.face(null); const till = e.t + 11; await S.until(() => { const d = S.far(oz); K.steer(oz, G.me.x, G.me.z, null, 0, 0, 1.4, 4.3); if (d < 1.1) { oz.steer_ = null; return true; } return e.t > till || d > 15; }, 12); if (S.far(oz) < 1.2) { oz.brawl_ = true; G.mods.cast?.brawl?.(oz, { fists: true, power: 4, leash: 12 }); await S.pause(6); G.mods.cast?.calm?.(); } return; }
      if (r === 1) { oz.play('cheer'); await S.say(oz, 'keep'); K.win(0, '', 120); } else { S.pay(tips / 2 | 0, 'Half the hat'); await S.say(oz, 'split'); } S.remember('ozzie', 'helped');
    });
  },
};

const proposal = {
  id: 'proposal', title: 'Say something', icon: 'star', weight: 0, foot: true, where: 'Public Garden', at: { k: 'common', x: -372, z: 141, yaw: 1.223 },
  start(K, e) {
    const S = scene(K, e, { at: proposal.at, leash: 26 }), theo = S.person('theo', 0, 0, PI); if (!theo) return null;
    return S.run(async () => {
      await S.meet(theo); await S.say(theo, 'ask'); let r = await S.reply(['Say how you met', 'Text her', 'You\'re on your own']); if (r === 2) return S.stay(theo); if (r === 1) await S.say(theo, 'text'); const grace = S.person('grace', 24, 1, PI); if (!grace) return; let good = 0;
      if (r === 1 || r < 0) { await S.say(theo, 'q1'); r = await S.reply(['How you met', 'Her eyes', 'Her parking']); } const a = ['met', 'eyes', 'park'][max(0, r)]; good += r === 1 ? 0 : 2; await S.say(theo, a);
      await S.say(theo, 'q2'); r = await S.reply(['Everything', 'Every Sunday', 'Soup when she\'s sick']); const b = ['every', 'sunday', 'soup'][max(0, r)]; good += r > 0 ? 2 : 1; await S.say(theo, b); grace.to(S.spot(.75, 1), { speed: 1.5 }).then(() => { grace.face(toward(theo)); theo.watch(null); theo.face(toward(grace)); });
      await S.say(theo, 'q3'); r = await S.reply(['Get on one knee', 'Sing it', 'Just hold out the ring']); const c = ['knee', 'sing', 'ring'][max(0, r)]; good += r === 1 ? 0 : r === 2 ? 2 : 1; await S.say(theo, c); await S.until(() => S.far(grace, theo) < 2.4, 14); theo.watch(null); theo.face(toward(grace)); grace.face(toward(theo));
      await S.say(grace, 'what'); await S.say(theo, 's' + a); await S.say(theo, 's' + b); if (c === 'knee') theo.crouch = .5; S.tick = () => { if (c === 'knee' && !theo.up_) theo.crouch = .5; }; if (c === 'sing') theo.play('laugh'); await S.say(theo, 's' + c); await S.pause(.8);
      if (good >= 5) { theo.up_ = true; theo.crouch = 0; grace.play('cheer'); await S.say(grace, 'yes'); K.confetti(theo.x, theo.y + 2, theo.z, 30); K.sound('cheer', theo, { vol: .6 }); theo.play('cheer'); await S.say(theo, 'won'); S.pay(60, 'Best stranger'); S.remember('theo', 'helped'); }
      else if (good >= 3) { await S.say(grace, 'mid'); theo.up_ = true; theo.crouch = 0; theo.play('point'); theo.face('you'); await S.say(theo, 'that'); grace.face('you'); await S.pause(.7); grace.face(toward(theo)); theo.face(toward(grace)); await S.say(grace, 'but'); K.confetti(theo.x, theo.y + 2, theo.z, 18); S.pay(25, 'Helped, a bit'); S.remember('theo', 'helped'); }
      else { theo.up_ = true; theo.crouch = 0; await S.say(grace, 'low'); S.leave(grace, 34, 2, 1.6); theo.face('you'); await S.say(theo, 'lost'); theo.play('hands'); }
    });
  },
};

const dog = {
  id: 'dog', title: 'Her good teeth', icon: 'star', weight: 0, foot: true, where: 'Boston Common', at: { k: 'common', x: -57, z: 26, yaw: PI * .6 },
  start(K, e) {
    const G = K.G, S = scene(K, e, { at: dog.at, leash: 60, limit: 200 }), ma = S.person('halloran', 0, 0, PI), dp = S.open(15, 1, .5), d = K.beast('dog', dp.x, dp.z, dp.h, { size: 1.15 }); if (!ma || !d) return null; const teeth = K.thing('teeth', d.x, d.z, { mid: 0, size: 1.7, dead: true }); let carried = true;
    S.tick = () => { if (!carried || teeth.gone) return; const h = d.head?.z ? d.head : null; teeth.y = d.y; teeth.up = h ? h.y - d.y - .03 : .42; const r = h ? .1 : .42; teeth.x = (h ? h.x : d.x) + sin(d.h) * r; teeth.z = (h ? h.z : d.z) - cos(d.h) * r; teeth.h = d.h; };
    return S.run(async () => {
      await S.meet(ma, { label: 'Help' }); await S.say(ma, 'ask'); let r = await S.reply(['I\'ll get them', 'What\'s it worth?', 'He can keep them']); if (r === 2) return S.stay(ma); if (r === 1) await S.say(ma, 'worth'); await S.say(ma, 'how');
      let v = 0, look = false, t = 2.2, warm = 0, ran = 0, got = false, bolt = 0, near = false; const watch = on => { look = on; t = on ? 1.5 + random() * 1.1 : 1.9 + random() * 1.8; warm = 0; if (on) { d.face('you'); d.watch('you'); d.play('idle'); d.play('leap'); } else { d.watch(null); const a = turnTo(G.me, d) + (random() - .5); d.face(G.there(d.x + sin(a) * 9, d.z - cos(a) * 9)); d.play('graze'); } }; watch(false);
      await S.until(dt => {
        const far = S.far(d); v += (min(9, abs(G.me.speed)) - v) * min(1, dt * 5); bolt -= dt; if (bolt > 0) { K.prompt(null); return false; } if ((t -= dt) < 0) watch(!look); warm += dt; K.prompt(far < 1.9 ? { label: 'Grab the teeth', icon: 'action', run: () => { got = true; }, near: .05 } : null); if (got) return true; if (!near && far < 6) { near = true; S.say(ma, 'near', { over: true }); }
        if (look && warm > .7 && v > .6 && far < 13) { ran++; bolt = 2.6; K.sound('bark', d, { vol: .6 }); d.face(null); d.watch(null); let p = null; for (let i = 0; i < 14 && !p; i++) { const a = turnTo(G.me, d) + (random() - .5) * 2.4, q = { x: d.x + sin(a) * 9, z: d.z - cos(a) * 9 }; if (K.free(q.x, q.z, .5) && S.far(q, ma) < 30) p = q; } p ||= S.open(12, 0); if (ran < 3) { d.to(G.there(p.x, p.z), { speed: 6 }); S.say(ma, 'ran', { over: true }); look = false; t = 3; } }
        return ran >= 3;
      }, 120); K.prompt(null);
      if (!got) { d.scare(d.x - G.me.x, d.z - G.me.z); await S.say(ma, 'lost'); return; } carried = false; teeth.free(); K.sound('bark', d, { vol: .5 }); d.watch('you'); d.play('bark'); S.say(ma, 'got', { over: true }); await S.until(() => { K.offer(ma, 4, 'Teeth', 'action', () => { got = 2; }); return got === 2; }, 60); K.prompt(null); ma.face('you'); if (got !== 2) return;
      r = await S.reply(['Here you go', 'Forty dollars']); if (r === 1) { await S.say(ma, 'ransom'); S.pay(40, 'Dental ransom'); S.remember('halloran', 'wronged', { owe: 40 }); } else { await S.say(ma, 'thanks'); S.pay(20, 'Good teeth, returned'); S.remember('halloran', 'helped'); } d.to(ma.spot, { speed: 2.4, stop: 1.2 });
    });
  },
};

export const FOLKS2 = [sleeper, cups, busker, proposal, dog];

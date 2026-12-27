import { scene, memory } from './chaos-scene.js';
import { FOLK } from './chaos-lines.js';

const { PI, sin, cos, atan2 } = Math, WAIT = 420;
const due = G => Object.entries(memory(G)).filter(([id, m]) => FOLK[id]?.says[m.did === 'wronged' ? 'angry' : 'again'] && !m.met && (G.stats.played || 0) - m.at > WAIT);
const GIFT = { terry: 40, nico: 15, denise: 20, doug: 25, tess: 20, owen: 20, dom: 50, ozzie: 20, theo: 30, halloran: 10 };

const again = {
  id: 'again', title: 'You again', icon: 'star', weight: 5, foot: true, where: 'Anyone you meet', when: G => due(G).length > 0,
  start(K, e) {
    const G = K.G, list = due(G); if (!list.length) return null; const [id, m] = list[Math.random() * list.length | 0], p = K.spotAhead(15, .5); if (!p) return null; const at = { ...G.there(p.x, p.z), yaw: p.h - (G.here(G.there(p.x, p.z)).turn || 0) }, S = scene(K, e, { at, leash: 26, limit: 90 }), a = S.person(id, 0, 0, PI); if (!a) return null;
    const own = memory(G); return S.run(async () => {
      await S.until(() => S.far(a) < 12 && !G.mods.talk?.now, 30); if (S.far(a) > 14) return; a.face('you'); a.watch('you'); a.play('wave'); m.met = 1; G.dirty();
      if (m.did !== 'wronged') { a.to(G.there(G.me.x, G.me.z), { speed: 1.7, stop: 2 }); await S.say(a, 'again'); await S.until(() => S.far(a) < 3.2, 5); a.halt(); a.face('you'); S.pay(GIFT[id] || 20, 'From ' + FOLK[id].name); a.play('cheer'); await S.pause(1.2); S.leave(a, 34, 3); return; }
      a.play('point'); await S.say(a, 'angry'); if (S.far(a) > 12) return; const owe = m.owe || 50, brawl = async key => { S.say(a, key, { over: true }); a.brawl_ = true; G.mods.cast?.brawl?.(a, { fists: true, power: 5, leash: 16 }); await S.pause(9); if (!a.down) G.mods.cast?.calm?.(); };
      if (id === 'terry') { if (await S.reply(['I\'m sorry', 'It was his garage']) === 0) { await S.say(a, 'sorry'); m.did = 'helped'; } else await brawl('fight'); }
      else if (id === 'denise') { if (await S.reply([`Here's $${owe}`, 'You snooze, you lose']) === 0 && G.spend(owe, 'Made it right') !== false) { await S.say(a, 'paid'); m.did = 'helped'; } else { await S.say(a, 'curse'); S.leave(a, 34, 3, 2.2); } }
      else if (id === 'ozzie') { if (await S.reply([`Here's your $${owe}`, 'Finders keepers']) === 0 && G.spend(owe, 'Hat money') !== false) { await S.say(a, 'back'); m.did = 'helped'; } else { await S.say(a, 'song'); S.leave(a, 34, 3); } }
      else if (await S.reply([`Here's your $${owe}`, 'Cost of business']) === 0 && G.spend(owe, 'Tooth money') !== false) { await S.say(a, 'back'); m.did = 'helped'; }
      else { const d = K.beast('dog', a.x + 1, a.z + 1, 0, { size: 1.15 }); await S.say(a, 'keep'); d?.fight?.({ power: 4, leash: 26 }); await S.pause(7); d?.end?.(); } own[id] = m; G.dirty();
    });
  },
};
export const AGAIN = [again];

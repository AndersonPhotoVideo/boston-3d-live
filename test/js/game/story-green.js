import { clamp, pick } from './story-kit.js';
import { createHouse } from './story-house.js';
import { cast as face, plain } from './ui-faces.js';

const { PI, abs, sin, cos, max, min, random, hypot } = Math, WEST = -PI / 2, EAST = PI / 2, SOUTH = PI, K = 'stroke="#17120f" stroke-width="5" stroke-linejoin="round"';
const shuffle = l => { const a = l.slice(); for (let i = a.length; --i > 0;) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

face('crisp', 'Mr. Crisp', '#7a7f4a', () => plain('#f0c8ac', '#c9c7c0', '#cfd6c2', `<path d="M83 146l8 40 8-40Z" fill="#6a4a2a" ${K}/><g fill="none" stroke="#17120f" stroke-width="4"><rect x="58" y="86" width="28" height="18"/><rect x="96" y="86" width="28" height="18"/><path d="M86 92h10"/></g>`));
face('mike', 'Methadone Mike', '#5f7f9a', () => plain('#e3b48e', '#8f8c86', '#4a6a82', `<path d="M40 74C38 30 64 16 91 16s53 14 51 58c-16-10-34-13-51-13s-35 3-51 13Z" fill="#2f4a3a" ${K}/><path d="M40 74q51-22 102 0v12q-51-18-102 0Z" fill="#3f6a50" ${K}/><path d="M56 112q6 40 35 38 29 2 35-38-12 10-22 4-13-6-26 0-10 6-22-4Z" fill="#a9a59c" ${K}/><path d="M80 126q11 7 22 0" fill="none" stroke="#17120f" stroke-width="5" stroke-linecap="round"/>`));
face('denise', 'Denise', '#4f7f8a', () => plain('#b98766', '#1d1512', '#4f7f8a', `<path d="M128 60c26 6 30 44 18 78-12-8-16-30-16-50Z" fill="#1d1512" ${K}/><path d="M45 84C36 30 64 14 91 14s55 16 46 70c-5-28-22-38-46-38S50 56 45 84Z" fill="#1d1512" ${K}/><rect x="104" y="162" width="26" height="18" rx="3" fill="#fff" ${K}/>`));
face('lenny', 'Lenny Pappas', '#2f5fa0', () => plain('#dba67e', '#4a4a4e', '#23407a', `<path d="M44 66C44 34 66 22 91 22s47 12 47 44Z" fill="#23407a" ${K}/><path d="M38 68h106v10H38Z" fill="#17120f" ${K}/><circle cx="91" cy="48" r="11" fill="#fff" ${K}/><path d="M85 44h12M91 44v12" stroke="#17120f" stroke-width="4"/><path d="M64 114q27-13 54 0-10 9-27 5-17 4-27-5Z" fill="#4a4a4e" ${K}/>`));
face('fallon', 'Mrs. Fallon', '#7a5a8a', () => plain('#dba27f', '#6f6861', '#7a5a8a', `<circle cx="91" cy="18" r="17" fill="#6f6861" ${K}/><path d="M44 82c-10-50 20-66 47-66s57 16 47 66c-10-26-22-34-47-34s-37 8-47 34Z" fill="#6f6861" ${K}/><path d="M62 150q29 20 58 0" fill="none" stroke="#e8c25a" stroke-width="6"/>`));
face('outlet', 'Kid With No Battery', '#3f6f96', () => plain('#6b4530', '#17120f', '#3f7f96')); face('yellow', 'Man In Yellow', '#c9a24a', () => plain('#c98f63', '#2a1d14', '#c9a24a', `<path d="M44 68C44 36 66 24 91 24s47 12 47 44Z" fill="#23211f" ${K}/><path d="M84 66h66v10H84Z" fill="#23211f" ${K}/><path d="M62 116q29 34 58 0-6 28-29 30-23-2-29-30Z" fill="#2a1d14" ${K}/>`));

const CRISP = { name: 'Mr. Crisp', fig: 'm2', top: 0xcfd6c2, low: 0x55523f, wear: 'plain', hold: 'clipboard', stance: 'notes', gait: { stride: .82, swing: .5, foot: .8 } };
export const MIKE = { name: 'Mike', fig: 'm5', top: 0x4a6a82, low: 0x3a3d42, hair: 0x8f8c86, wear: 'plain', stance: 'hips', gait: { stride: .95, swing: .9 } };
const LENNY = { name: 'Lenny Pappas', fig: 'm2', top: 0x23407a, low: 0x1b2438, wear: 'plain', stance: 'belt', gait: { stride: .85, sway: 1.2 } };

export function stock(m) {
  const T = m.game.T, make = m.props.make; if (!make || make.weed) return;
  const tint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  const box = (w, h, d, x, y, z, c, ry = 0) => tint(new T.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z), c), tube = (a, b, h, x, y, z, c, s = 12) => tint(new T.CylinderGeometry(a, b, h, s).translate(x, y, z), c);
  make.weed = () => [tube(.15, .11, .22, 0, .11, 0, '#b8573a'), tube(.16, .16, .03, 0, .215, 0, '#c9694a'), tube(.014, .018, .5, 0, .46, 0, '#6f8a3c', 6), ...[.34, .46, .58, .7].flatMap((y, j) => Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + j * .5, s = 1 - j * .16; return tint(new T.ConeGeometry(.035 * s, .26 * s, 4).scale(1, 1, .35).rotateX(PI / 2 + .35).translate(0, 0, .13 * s).rotateY(a).translate(0, y, 0), j % 2 ? '#5f9a3c' : '#4a8232'); })), tint(new T.SphereGeometry(.05, 7, 6).scale(1, 1.5, 1).translate(0, .76, 0), '#8fb45a')];
  make.heater = () => [box(.5, .42, .18, 0, .27, 0, '#c9a27a'), box(.4, .3, .02, 0, .28, -.095, '#3a2a22'), ...[0, 1, 2, 3].map(i => box(.38, .02, .02, 0, .18 + i * .07, -.108, '#ff7a3a')), box(.54, .04, .22, 0, .5, 0, '#8f969c'), box(.06, .06, .22, -.2, .03, 0, '#5a4a3c'), box(.06, .06, .22, .2, .03, 0, '#5a4a3c'), box(.1, .03, .1, .15, .53, 0, '#2b2b2b')];
  make.tin = () => [tube(.17, .17, .13, 0, .065, 0, '#b0392f', 20), tube(.175, .175, .03, 0, .14, 0, '#e9dcc0', 20), box(.2, .06, .01, 0, .07, -.17, '#e9dcc0'), tube(.02, .02, .03, 0, .165, 0, '#c9a24a', 8)];
  const jar = (a, b) => () => [tube(.09, .09, .19, 0, .095, 0, a), tube(.095, .095, .09, 0, .09, 0, '#f4f4f0'), tube(.095, .09, .045, 0, .21, 0, b)]; make.jarfocus = jar('#7c9a4a', '#17171a'); make.jarunfocus = jar('#8a7ab0', '#17171a'); make.jarsunday = jar('#c9a24a', '#17171a'); make.jarpro = jar('#23262a', '#0c0c0e');
  make.printer = () => [box(.5, .26, .4, 0, .13, 0, '#dfe2e0'), box(.44, .04, .3, 0, .28, .02, '#b9bfbd'), box(.36, .02, .3, 0, .08, -.3, '#f8f8f4'), box(.08, .02, .02, .17, .2, -.205, '#5cff8c')];
  make.tkey = () => [tint(new T.CylinderGeometry(.022, .022, .24, 10).rotateX(PI / 2), '#c99a3c'), tint(new T.CylinderGeometry(.02, .02, .2, 10).rotateZ(PI / 2 + .12).translate(0, 0, .12), '#b5872f'), box(.05, .05, .05, 0, 0, -.13, '#8a6420')];
}

const play = (m, kind, spot, data, press) => ({ kind: m.bot ? 'press' : kind, spot, data, press });
const doorOf = (m, id) => { const p = m.place(id, 'common', 0, 0); return { spot: { k: p.k, x: p.x, z: p.z }, yaw: p.yaw }; };
const inroom = (m, id) => { const I = m.game.host.inside; return I.on?.place.id === id; };
const leaveBy = id => m => { m.indoors(null); const I = m.game.host.inside; if (I.on?.place.id === id) I.leave(Object.keys(I.on.place.doors)[0]); };
async function room(m, id, nodes, x, z, yaw, why) {
  stock(m); const h = createHouse(m, id, { nodes }); if (m.again || !inroom(m, id)) await h.stand(x, z, yaw, Object.keys(h.place.doors)[0]); h.lock(why); h.sit = (x, z, yaw, tall = 1) => ({ spot: h.at(x, z), yaw: yaw + h.turn, kind: 'person', height: 1.75 * tall }); return h;
}
async function outside(m, id, h) { if (h) h.leaving = true; if (inroom(m, id)) { const I = m.game.host.inside; m.sfx('door'); await m.hold(I.leave(Object.keys(I.on.place.doors)[0])); } for (let i = 0; i < 20 && m.game.me.inside; i++) await m.wait(.1); m.indoors(null); }
async function goIn(m, id, text, sub) { const d = doorOf(m, id); m.goal(text, sub); m.mark(d.spot, { r: 1.6, icon: 'heart' }); await m.until(() => inroom(m, id) || m.far(d.spot) < 1.9 && !m.me.car, { kind: 'go', spot: d.spot, thing: d.spot, r: 1.9, foot: true }); m.unmark(); }
function thin(m, ids) { const I = m.game.host.inside, off = m.each(() => { const f = I.crowd.folk; for (let i = f.length; i--;) if (ids.includes(f[i].pin?.id)) { if (f[i].hat) f[i].hat.visible = false; f.splice(i, 1); } }); return m.own({ free() { off(); if (I.on) I.crowd.show(I.on); } }); }
function hands(m, h) {
  const G = m.game; let p = null, name = ''; const off = m.each(() => { if (!p) return; const y = G.me.yaw, o = p.mesh; o.visible = !m.cut.on; o.position.set(G.me.x + sin(y) * .62, h.floor(G.me.x, G.me.z) + .78, G.me.z - cos(y) * .62); o.rotation.y = -y; });
  return m.own({ get name() { return name; }, take(n) { m.free(p); const [x, z] = h.mine(); name = n; p = h.prop(n, x, z, { y: .8 }); }, drop() { m.free(p); p = null; name = ''; }, free() { off(); p?.free(); p = null; } });
}

const CLUB = [[1.6, -1.2], [.6, -1.6], [-.6, -1.4], [-1.6, -1.45], [-.5, -3.5], [.9, -3.6], [1.9, -3.2], [1.9, -4.6], [.3, -5.6], [-1.6, -6.2], [.3, -6.5], [1.7, -6.3], [2.0, -7.6]];
const beside = (who, r, o) => ({ from: { on: who, r, u: 1.6, f: .55 }, to: { on: who, r: r * .92, u: 1.6, f: .5 }, look: { on: who, u: 1.5 }, fov: 40, free: true, t: 2, ...o });
const STOPS = { window: { name: 'the window', near: 'by window', to: [-1.4, -1.55, SOUTH], put: [-1.4, .02, -.48] }, chairs: { name: 'the coffee table', near: 'on table', to: [-.55, -3.5, WEST], put: [-1.45, .41, -3.42] }, sofa: { name: 'the sofa', near: 'on sofa', to: [1.85, -4.75, EAST], put: [2.78, .45, -4.75] }, counter: { name: 'the counter', near: 'on counter', to: [.15, -6.5, 0], put: [.12, 1.02, -7.36] }, fridge: { name: 'the fridge', near: 'by fridge', to: [2.0, -7.7, 0], put: [2.1, .02, -8.5] } };
const FOUND = { weed: ['"Tomatoes," says the tag. These have never been tomatoes.', 'Plant number... no. No, that\'s one over. That\'s a strike.'], heater: ['This heater was recalled by a president who is dead.', 'It\'s warm. It\'s not plugged in. It\'s WARM.'], tin: ['An unlabeled tin. The state has a whole pamphlet about tins.'] };

const inspection = {
  id: 'inspection', title: 'Garden Variety', by: 'dot', icon: 'heart', after: ['dunked'], at: m => m.off(doorOf(m, 'barbs'), 0, -3.4), pitch: 'Nana\'s friend Barb sells weed and doilies. The state is coming to count both.', par: [330, 480], clean: [6, 14], pay: 3000, hard: 1.02, tod: 'day',
  moral: 'Everything was in order. The order was backwards.', unlock: { id: 'barb', text: 'Barb says you eat free. Barb says that to everybody, but she means you.' }, end: leaveBy('barbs'),
  stages: [
    async m => {
      stock(m); const { S } = m.cut, d = doorOf(m, 'barbs'), dot = m.get('dot', () => m.actor('dot', m.off(d, -1.0, -2.2), d.yaw)), f = m.get('f', () => m.actor('fitzy', m.off(d, 1.1, -2.6), d.yaw)), k = m.get('k', () => m.actor('mack', m.off(d, .1, -4.2), d.yaw)); if (m.game.host.tod.mode === 'night') m.dark('day'); k.face(dot.spot); dot.face(k.spot); f.face(k.spot);
      await m.scene(d, [
        { from: [3.6, 1.7, -8.5], to: [2.2, 1.7, -7.4], look: [-.2, 1.7, 0], fov: 46, wide: true, t: 2.8, music: 'comedy', say: ['dot', 'Barb and me go back to the phone company. She sells the grass now. Legally. It took all the fun out of it.'] },
        S.close(k, { t: 2, act: () => m.act(k, 'talk'), say: ['mack', 'If it\'s legal, why does she need us?'] }),
        S.close(dot, { side: -1, t: 3, act: () => m.act(dot, 'point'), say: ['dot', 'She\'s allowed twelve plants. She\'s got fifteen. And a heater that started two fires. And a tin nobody\'s labeled.'] }),
        S.two(dot, f, { t: 3, say: ['dot', 'Somebody keeps writing the state about her. Fourteen letters. Today they\'re sending a man with a clipboard, and if he gets three things on her, she\'s closed.'] }),
        S.close(f, { side: -1, t: 2.4, act: () => m.act(f, 'shrug'), say: ['fitzy', 'So have her husband move the stuff.'] }),
        S.close(dot, { d: 1.4, t: 3, say: ['dot', 'Earl carried mail for forty years. He has no knees and he can\'t lie. You two have knees, and lying is all you do.'] }),
        S.close(k, { side: -1, t: 1.8, act: () => m.act(k, 'shrug'), say: ['mack', 'She\'s got us there.'] }),
      ], { face: d.yaw });
      if (m.me.car) await m.hold(m.walk(m.off(d, 0, -3), d.yaw)); m.drop('k'); m.chat([['dot', 'Wipe your feet. And say yes to the tea. If you say no she\'ll worry, and we don\'t have time for her to worry.']], .6); await goIn(m, 'barbs', 'Go in and see Barb', 'Her house, her rules');
    },
    async m => {
      m.free(m.has('dot'), m.has('f')); m.drop('dot'); m.drop('f'); const { S } = m.cut, G = m.game, h = await room(m, 'barbs', CLUB, 1.4, -1.7, -.25, 'You walked out on Barb. In front of Earl.'), barb = h.sit(-.6, -8.2, SOUTH, .97), earl = h.sit(2.75, -1.95, WEST); m.music('comedy');
      const goods = [['weed', 'plant 13', 'chairs'], ['heater', 'the heater', 'sofa'], ['weed', 'plant 14', 'counter'], ['tin', 'the tin', 'fridge'], ['weed', 'plant 15', 'fridge']].map(([kind, name, at]) => ({ kind, name, at, p: null })), carry = hands(m, h); let mine = null;
      const slot = o => { const s = STOPS[o.at], n = goods.filter(q => q.at === o.at), i = n.indexOf(o); const side = o.at === 'sofa' || o.at === 'chairs' ? [0, (i - .5) * .5] : [(i - .5) * .5, 0], q = n.length > 1 ? side : [0, 0]; return [s.put[0] + q[0], s.put[1], s.put[2] + q[1]]; }, lay = () => { for (const o of goods) { m.free(o.p); o.p = null; if (!o.at || o.gone) continue; const [x, y, z] = slot(o); o.p = h.prop(o.kind, x, z, { y, yaw: o.at === 'sofa' ? WEST : o.at === 'chairs' ? EAST : 0, scale: o.kind === 'weed' ? .9 : 1 }); } }; lay();
      const mk = h.actor('mack', .1, -5.9, 0, { solid: false });
      await m.scene({ at: h.at(-.3, -6.6), yaw: h.turn }, [
        S.close(barb, { h: 1.52, t: 2.8, say: ['barb', 'You\'re Dot\'s. You\'re thin. We\'ll get to that. The man\'s coming at noon and he\'s got a list.'] }),
        S.close(mk, { t: 2, say: ['mack', 'Can\'t we just throw it all out the back?'] }),
        S.close(barb, { h: 1.52, side: -1, t: 3.4, say: ['barb', 'That heater was my mother\'s. No. Here\'s what I know about men with lists. Once they tick a thing, they never look at it again.'] }),
        S.close(barb, { h: 1.52, d: 1.4, t: 2.6, say: ['barb', 'So you put it where he\'s been, sweetheart. Not where he\'s going.'] }),
      ], { face: SOUTH + h.turn }); m.free(mk);
      const g = h.guard(CRISP, [[1.6, -1.0, 0]], { speed: 1 }), c = g.a; g.mode = 'list'; m.sfx('door'); const mk2 = h.actor('mack', .7, -2.2, .6, { solid: false }); c.face(mk2.spot);
      await m.scene({ at: h.at(1.2, -1.6), yaw: h.turn }, [
        S.close(c, { t: 3, say: ['crisp', 'Wendell Crisp, Cannabis Compliance. I have fourteen complaints and a sandwich at one.'] }),
        S.close(barb, { h: 1.52, t: 2, say: ['barb', 'That\'s Mack. Mack\'s helping me lift things.'] }),
        S.close(c, { side: -1, t: 3, act: () => m.act(c, 'talk'), say: ['crisp', 'I do the window, the coffee table, the sofa, the counter, the fridge. In that order. I have been offered other orders. I decline them.'] }),
      ], { face: h.turn }); m.free(mk2);
      const go1 = ['window', 'chairs', 'sofa', 'counter', 'fridge'], list = [...go1, ...go1.slice().reverse()], ticked = new Set(); let i = 0, mode = 'walk', t = 0, strikes = 0, seen = 0, stall = 2, read = false, over = false, turned = false; const shell = { goods, stops: STOPS, get index() { return i + (mode === 'look' ? read ? 1 : 0 : 0); }, get next() { return list[i]; }, get at() { return mode === 'look' ? list[i] : ''; }, get mine() { return mine; }, get strikes() { return strikes; }, h, g };
      const goalNow = () => m.goal(turned ? 'He\'s going round again. Backwards.' : 'Keep it off his list', mode === 'look' ? `He's checking ${STOPS[list[i]].name}` + (list[i + 1] && list[i + 1] !== list[i] ? `. Next: ${STOPS[list[i + 1]].name}` : '') : `Next: ${STOPS[list[i]].name}`), tally = () => m.meter('strikes', { label: `Strikes ${strikes} of 3`, value: strikes / 3, tone: strikes > 1 ? 'bad' : 'warn' });
      const strike = (o, line) => { strikes++; o.gone = true; o.at = ''; lay(); m.sfx('fail', { vol: .4 }); tally(); m.mute(); m.chat([['crisp', line]], .1); m.act(c, 'point'); if (strikes > 2 && !m.bot) G.after(1.4, () => m.fail('Three strikes. Barb\'s is closed. Earl is taking down the sign, slowly.', 'crisp')); }; tally();
      const send = () => { mode = 'walk'; read = false; g.go(STOPS[list[i]].to.slice(0, 2), turned ? 1.15 : .95); goalNow(); }; send();
      const near = () => { let best = null, d = 1.7; const [x, z] = h.mine(); for (const [id, s] of Object.entries(STOPS)) { const q = min(hypot(x - s.put[0], z - s.put[2]), hypot(x - s.to[0], z - s.to[1])) - (id === here ? .3 : 0); if (q < d) { d = q; best = id; } } return best; }, by = () => stall > 0 && !mine && hypot(h.mine()[0] - 1.8, h.mine()[1] + 2.1) < .9 && mode !== 'earl';
      let here = null; const can = () => { here = near(); return !over && !by() && !!here && (mine ? goods.filter(o => o.at === here).length < 2 : goods.some(o => o.at === here)); }, word = () => mine ? `Put ${STOPS[here]?.near || 'down'}` : `Take ${goods.find(o => o.at === here)?.name || ''}`;
      const b = m.button('move', { label: 'Take it', icon: 'gear', when: can, run: () => { if (!can()) return; if (mine) { mine.at = here; mine = null; carry.drop(); m.sfx('tick', { rate: .6 }); } else { mine = goods.find(o => o.at === here); mine.at = ''; carry.take(mine.kind); m.sfx('whoosh', { vol: .25 }); } lay(); tag = ''; } }); let tag = '';
      m.button('earl', { label: 'Get Earl talking', icon: 'speech', when: by, run: () => { stall--; mode = 'earl'; t = 8; g.go([1.55, -2.45], 1.3); m.mute(); m.chat([['earl', pick(['Compliance, huh? I had a dog on Pearl Street, he didn\'t comply. Sit down, this is a three-winter story.', 'You ever deliver a canoe? In the mail? Because I have.'])], ['crisp', 'I really have a... a canoe?']], .2); m.goal('Earl\'s got him', 'Move, move, move'); } });
      m.chat([['earl', 'Come see me if you need him slowed down. I\'ve got about two good stories left.']], 5);
      m.each(dt => {
        if (over) return; if (can()) { const w = word(); if (w !== tag) { tag = w; b.label(w); } }
        if (mode === 'walk' && g.there && !c.way) { mode = 'look'; t = m.bot ? 5 : turned ? 5.4 : i ? 7 : 9; c.face(STOPS[list[i]].to[2] + h.turn); goalNow(); }
        else if (mode === 'earl') { if (g.there && !c.way) c.face(earl.spot); if ((t -= dt) <= 0) send(); }
        else if (mode === 'look') {
          t -= dt; if (!read && t < (turned ? 3.4 : 4.2)) { read = true; const bad = goods.filter(o => o.at === list[i]); if (bad.length) bad.forEach(o => strike(o, pick(FOUND[o.kind]))); else { m.sfx('coin', { vol: .4 }); m.bark('crisp', [`${STOPS[list[i]].name[0].toUpperCase() + STOPS[list[i]].name.slice(1)}. Fine. Annoyingly fine.`, 'Tick. I like a tick.', 'Nothing here. Which is suspicious, but there\'s no box for that.'], 1); } ticked.add(list[i]); }
          if (t <= 0) { i++; if (i >= list.length) { over = true; return; } if (i === 5) { turned = true; m.mute(); m.chat([['crisp', 'Good. Now I do it backwards. People get clever.'], ['barb', 'Oh, he\'s good. Oh, I hate him.']], 0); } send(); }
        }
        const saw = mine && !c.down && c.v !== undefined && mode !== 'earl' && (() => { const a = m.here(c), dx = m.me.x - a.x, dz = m.me.z - a.z, d = hypot(dx, dz), q = Math.atan2(dx, -dz) - c.yaw - a.turn; return d < 4.6 && abs(Math.atan2(sin(q), cos(q))) < .62 && h.seen(c); })();
        seen = clamp(seen + (saw ? dt * .85 * m.ease : -dt * .5), 0, 1); m.meter('seen', seen > 0 ? { label: 'He\'s looking at you', value: seen, tone: seen > .5 ? 'bad' : 'warn' } : null);
        if (seen >= 1 && mine) { const o = mine; mine = null; carry.drop(); seen = 0; strike(o, 'What are you carrying? No. Put it on the floor. Step away from the horticulture.'); }
        if (c.hp < c.most) m.fail('You hit a state employee. In front of a doily.', 'crisp');
      });
      await m.until(() => over, play(m, 'shell', h.at(0, -3), shell, () => { over = true; })); m.meter('strikes', null); m.meter('seen', null); m.style = { score: 1 - strikes / 3, label: 'Strikes', text: String(strikes) }; carry.drop(); m.mute();
      const mk3 = h.actor('mack', 1.5, -5.6, 0, { solid: false }); c.halt(); await m.wait(.2); const c2 = h.actor(CRISP, .2, -6.2, 0, { solid: false }); m.free(c); mk3.face(c2.spot); c2.face(barb.spot);
      await m.scene({ at: h.at(0, -6.2), yaw: h.turn }, [
        S.close(c2, { t: 2.8, act: () => c2.face(mk3.spot), say: ['crisp', 'Both ways. Hm. I was told there would be a tin. The letters were very sure about the tin.'] }),
        S.close(barb, { h: 1.52, t: 2.4, say: ['barb', 'You\'ve been on your feet all day, Mr. Crisp. Have a brownie.'] }),
        S.close(c2, { side: -1, t: 2.6, act: () => m.act(c2, 'drink'), say: ['crisp', 'I can\'t accept gifts over four dollars. Is that walnut? I haven\'t had walnut since my divorce.'] }),
        S.close(earl, { h: 1.6, t: 2.2, say: ['earl', 'Barb. Which plate was that?'] }),
        S.close(barb, { h: 1.52, side: -1, d: 1.4, t: 2, music: 'tension', say: ['barb', 'Oh, no.'] }),
        S.close(c2, { t: 3, act: () => m.act(c2, 'idle'), say: ['crisp', 'I\'ll sign the certificate outside. The light\'s better outside. Has anyone else noticed the light?'] }),
      ], { fresh: m.v.seen ||= {}, face: SOUTH + h.turn });
      m.free(c2, mk3); m.chat([['barb', 'It\'s not worth anything until he signs it, honey. Go get him before he hugs a bus.']], .2); await outside(m, 'barbs', h);
    },
    async m => {
      stock(m); m.indoors(null); const { S } = m.cut, d = doorOf(m, 'barbs'), road = m.along(d.spot, 0), side = m.gap(m.off(road, 2, 0), d.spot) < m.gap(m.off(road, -2, 0), d.spot) ? 1 : -1, way = s => m.along(d.spot, s, side * (road.width / 2 + 2.2)).spot, start = m.open(way(64)), c = m.get('crisp', () => m.actor(CRISP, start, 0)); if (m.me.car) await m.hold(m.walk(null)); m.music('comedy'); c.play('dizzy');
      if (m.far(d.spot) > 40) await m.hold(m.walk(m.off(d, 0, -1.4), d.yaw + PI));
      const SEES = ['Look at this grate. Somebody MADE this grate.', 'That pigeon has a whole job and he doesn\'t even know it.', 'I think that tree is lowering its voice for me.', 'I\'ve written nine hundred citations. Nobody\'s ever written me back.', 'Do you smell that? That\'s Tuesday.'], COME = ['It\'s beautiful, Wendell. Keep walking.', 'Yep. Great grate. This way.', 'He\'s fine, Wendell. He\'s got a union.'], HUSH = ['The bus! She\'s so BIG! Hello!', 'They painted lines on the ground. Just for us!']; let n = 0, state = 'wait', far = 0, left = 0, since = 0, rest = 0, told = false; const total = 4;
      await m.go(c, { text: 'Find Mr. Crisp', sub: 'He\'s up the block, talking to a mailbox', r: 3, foot: true, leash: 0 }); m.chat([['crisp', 'You\'re from the shop! This mailbox has been standing here the whole time. Nobody\'s relieved it.'], ['mack', 'Your pen\'s back at Barb\'s, Mr. Crisp. Come on.']], .1); state = 'follow'; const back = () => { m.goal('Walk him back to Barb\'s', 'He follows you. Mostly.'); m.mark(d.spot, { r: 2, icon: 'heart' }); }; back();
      const call = m.button('come', { label: 'Come on Wendell', icon: 'speech', when: () => state === 'gaze' && m.far(c) < 3.2 || state === 'road' && m.far(c) < 3.4, run: () => { const was = state; state = 'follow'; rest = 0; c.face(undefined); c.play('idle'); m.mute(); m.chat([['mack', was === 'road' ? 'Sidewalk! Sidewalk, Wendell!' : COME[n % COME.length]]], 0); back(); } });
      const herd = { c, get state() { return state; }, press: () => call.press(), home: d.spot };
      m.each(dt => {
        if (m.cut.on) return; const gap = m.far(c); since += abs(m.me.speed) > .4 && state === 'follow' ? dt : 0; if (state === 'follow') { if ((rest -= dt) <= 0) { rest = .35; if (gap > 2.2) c.to(m.mine(), { speed: gap > 6 ? 2.6 : 1.7, stop: 1.7 }); }
          if (since > 7 && n < total && m.far(d.spot) > 9 && gap < 6) { since = 0; c.halt(); if (n % 2) { state = 'road'; left = 9 / m.ease; const p = m.road(c.spot).spot; c.to(p, { speed: 1.5, stop: .5 }); m.mute(); m.chat([['crisp', HUSH[(n >> 1) % HUSH.length]]], 0); m.goal('Get him out of the road', 'Grab him before the bus does'); m.mark(c, { r: 1.6, icon: 'target', colour: '#ff4a3d', route: false }); m.sfx('horn', { vol: .6 }); } else { state = 'gaze'; c.play('point'); m.mute(); m.chat([['crisp', SEES[n % SEES.length]]], 0); m.goal('He\'s stopped to look at something', 'Go and get him'); m.mark(c, { r: 1.6, icon: 'person', route: false }); } n++; } }
        if (state === 'road') { left -= dt; m.meter('bus', { label: 'Here comes the bus', value: clamp(1 - left / (9 / m.ease), 0, 1), tone: 'bad' }); if (left < 3 && !told) { told = true; m.sfx('horn'); } if (left <= 0 && !m.bot) m.fail('He hugged the bus. The bus was running late and did not hug back.', 'dot'); } else { told = false; m.meter('bus', null); }
        far = gap > 26 ? far + dt : 0; if (far > 1 && far < 1 + dt * 1.5) m.bark('fitzy', ['You lost him! He\'s stoned off his ass! He\'s petting a parking meter!'], 5); if (far > 9 && !m.bot) m.fail('He wandered off to Somerville. They made him mayor.', 'fitzy'); if (c.down || c.hp < c.most) m.fail('You flattened the only man who can sign it.', 'dot');
      });
      await m.until(() => m.far(d.spot) < 4.5 && m.gap(c, d.spot) < 6.5 && state === 'follow', play(m, 'herd', d.spot, herd, () => { state = 'follow'; n = total; c.halt(); c.place(m.off(d, .8, -2.4), 0); })); m.meter('bus', null); m.unmark(); c.halt(); m.free(c); m.drop('crisp');
      const c2 = m.actor(CRISP, m.off(d, -.2, -2.3), d.yaw), f = m.actor('fitzy', m.off(d, 1.3, -2.7), d.yaw), dot = m.actor('dot', m.off(d, -1.6, -2.7), d.yaw), k = m.actor('mack', m.off(d, .2, -4.2), d.yaw); c2.face(k.spot); f.face(c2.spot); dot.face(c2.spot); k.face(c2.spot);
      await m.scene(d, [
        S.two(c2, k, { t: 3, say: ['crisp', 'There. Signed. I dotted the I twice, it looked lonely. Why would anybody write fourteen letters about this place?'] }),
        S.close(k, { t: 1.8, say: ['mack', 'We were hoping you\'d tell us.'] }),
        S.close(c2, { side: -1, t: 3.2, act: () => m.act(c2, 'shrug'), say: ['crisp', 'I can\'t say who. They\'re anonymous. I can hold them out in the wind, like this, and look at that cloud.'] }),
        S.close(f, { t: 3, act: () => m.act(f, 'text'), say: ['fitzy', 'They\'re all typed. No capital letters. Fourteen letters and not ONE capital.'] }),
        S.close(dot, { side: -1, d: 1.5, t: 2, say: ['dot', 'Who\'s too good for capitals?'] }),
        S.two(f, k, { side: -1, t: 3.4, act: () => { f.face(k.spot); k.face(f.spot); }, say: ['fitzy', 'hi. The glass place on Newbury. That\'s not me saying hi, that\'s the name. Small H, and a period, like they\'re disappointed in you.'] }),
        S.close(dot, { d: 1.35, t: 2.4, say: ['dot', 'Then go say hi.'] }),
      ], { fresh: m.v.seen ||= {}, face: d.yaw });
    },
  ],
};

const SHOP = [[-1.8, -1.0], [-1.1, -2.6], [-.15, -2.4], [-.15, -4.6], [-.15, -6.9], [2.6, -2.6], [2.6, -4.6], [2.6, -6.7], [1.4, -7.2], [-1.6, -7.1], [2.0, -8.5], [-2.7, -4.6], [-1.5, -4.65], [1.2, -4.65], [-1.5, -2.5], [1.2, -2.5]], BACK = [[2.0, -10.1], [.6, -10.4], [-1.0, -11.0], [2.4, -11.2], [-2.4, -10.4]];
const JARS = { focus: ['Focus.', [-1.55, -3.6], [-1.55, -2.75]], unfocus: ['Unfocus.', [1.25, -3.6], [1.25, -2.75]], sunday: ['Sunday.', [-1.55, -5.7], [-1.55, -6.55]], pro: ['Pro.', [1.25, -5.7], [1.25, -6.55]] };
const CUST = { cust1: { name: 'Customer', fig: 'f1', top: 0x3f6f96, wear: 'plain' }, cust2: { name: 'Customer', fig: 'f3', top: 0x9a5a6a, wear: 'plain' }, cust3: { name: 'Customer', fig: 'f4', top: 0xd8b04a, wear: 'plain' }, cust4: { name: 'Customer', fig: 'm4', top: 0xb8e23a, low: 0x20242c, wear: 'plain' }, cust5: { name: 'Customer', fig: 'm6', top: 0x6a4a3a, wear: 'plain' } };
face('cust1', 'Customer', '#3f6f96', () => plain('#8a5a3c', '#1d1512', '#3f6f96', `<path d="M40 138C28 40 58 12 91 12s63 28 51 126l-16 3c6-56 0-80-35-84-35 4-41 28-35 84Z" fill="#1d1512" ${K}/><circle cx="47" cy="114" r="5" fill="#e8c25a" ${K}/><circle cx="135" cy="114" r="5" fill="#e8c25a" ${K}/>`)); face('cust2', 'Customer', '#9a5a6a', () => plain('#dba27f', '#6f6861', '#9a5a6a', `<circle cx="91" cy="18" r="17" fill="#6f6861" ${K}/><path d="M44 82c-10-50 20-66 47-66s57 16 47 66c-10-26-22-34-47-34s-37 8-47 34Z" fill="#6f6861" ${K}/><path d="M62 150q29 20 58 0" fill="none" stroke="#e8c25a" stroke-width="6"/>`)); face('cust3', 'Customer', '#a8842a', () => plain('#9a6444', '#1d1512', '#d8b04a', `<path d="M40 138C28 40 58 12 91 12s63 28 51 126l-16 3c6-56 0-80-35-84-35 4-41 28-35 84Z" fill="#1d1512" ${K}/><circle cx="47" cy="114" r="5" fill="#e8c25a" ${K}/><circle cx="135" cy="114" r="5" fill="#e8c25a" ${K}/>`)); face('cust4', 'Customer', '#6f8a1f', () => plain('#6b4530', '#17120f', '#b8e23a')); face('cust5', 'Customer', '#6a4a3a', () => plain('#e6bb94', '#17120f', '#6a4a3a', `<g fill="none" stroke="#17120f" stroke-width="5"><rect x="54" y="82" width="32" height="26" rx="8"/><rect x="96" y="82" width="32" height="26" rx="8"/><path d="M86 92h10"/></g>`));
const SAID = {
  focus0: ['cust3', 'I have to build a crib tonight. The instructions are in Swedish and so is my wife.'], focus1: ['cust4', 'I\'ve got forty slides at nine o\'clock, and for once I\'d like to care about one of them.'], focus2: ['cust5', 'My taxes are due. They were due when I was thirty.'],
  unfocus3: ['cust1', 'My watch says I slept two hours. My phone says four. I want them both to shut up.'], unfocus4: ['cust5', 'I\'d like to look at a ceiling and have no opinion about it.'], unfocus5: ['cust4', 'I ran a marathon and my brain is still going.'],
  sunday6: ['cust2', 'My mother-in-law\'s coming over with the photo albums. I love her. Help me.'], sunday7: ['cust3', 'Four hours at a barbecue. Other people\'s kids. I have to be nice the whole time.'], sunday8: ['cust1', 'It\'s my cousin\'s christening, and my ex is the godfather.'],
  pro9: ['cust4', 'My boss has the thirty-eight dollar one. I need people to see me holding something else.'], pro10: ['cust2', 'Which one\'s the best? Don\'t tell me what it does. Tell me what it costs.'], pro11: ['cust3', 'I don\'t smoke. It\'s for the shelf behind me on video calls.'],
}, WISH = Object.keys(SAID).map(k => [k.replace(/\d+$/, ''), k]);
const YES = ['Oh, you GET me.', 'How did you know? Don\'t answer that.', 'I\'ve been to four doctors. You took nine seconds.', 'I feel so heard, and I didn\'t even listen.'], NO = { focus: 'I can\'t sleep NOW, and you want to wake me up?', unfocus: 'I\'ll be asleep in the potato salad.', sunday: 'This is for families. Do I look loved to you?', pro: 'Ninety-nine dollars? I asked for help, not a relationship.' };
const KNOCK = [
  ['Hello? The little light\'s on. Who\'s in team?', [['Me. I\'m finding my breath.', 1, 'Take your time. Breath is a journey. I\'m right outside.'], ['Nobody.', 0, 'Nobody doesn\'t usually answer.'], ['Restocking the mints.', 1, 'They\'re very small. That makes sense.']]],
  ['I hear a printer. We\'re paperless.', [['I\'m printing evidence.', 0, 'Ha! ...Is that a bit? I don\'t always get bits.'], ['It\'s a white noise machine.', 1, 'Huh. It\'s a very white store. Okay.'], ['That\'s my stomach.', 1, 'You should see somebody. Not here. Somebody real.']]],
  ['Last one. If you\'re team, what\'s the word on the big wall?', [['Think.', 0, 'That\'s the FIRST word. Everybody gets the first word.'], ['Eventually.', 1, 'Eventually. Right. Sorry. They make me ask.'], ['Hi?', 0, 'You said it like a question. We don\'t say it like a question.']]],
];

const vibe = {
  id: 'vibecheck', title: 'Vibe Check', by: 'fitzy', icon: 'drone', after: ['inspection'], at: m => m.off(doorOf(m, 'hi'), 0, -3.4), pitch: 'Get hired by the most expensive weed shop on Newbury. Then rob its printer.', par: [300, 430], clean: [6, 14], pay: 10000, hard: 1.1, tod: 'day',
  moral: 'You were employee of the month. It was a very short month.', unlock: { id: 'hi', text: 'hi. has reopened under new management. It is the same management. They are sorry in lowercase.' }, end: leaveBy('hi'),
  then: { id: 'afterhi', name: 'Barb', lines: [['barb', 'Sweetheart, that inspector came back. He wants the brownie recipe. He says it\'s for a report.'], ['barb', 'I left out the walnuts. Let him work for it.']] },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, d = doorOf(m, 'hi'), f = m.get('f', () => m.actor('fitzy', m.off(d, 1.0, -2.6), d.yaw + PI)), k = m.get('k', () => m.actor('mack', m.off(d, -.6, -3.2), d.yaw)); if (m.game.host.tod.mode === 'night') m.dark('day'); f.face(k.spot); k.face(f.spot);
      await m.scene(d, [
        { from: [-3.4, 1.6, -8], to: [-2, 1.7, -7], look: [.2, 1.8, 0], fov: 46, wide: true, t: 2.6, music: 'heist', say: ['fitzy', 'Look at it. One jar to a table. My uncle\'s wake had more stuff in it.'] },
        S.close(k, { t: 2.2, act: () => m.act(k, 'talk'), say: ['mack', 'We\'ve got the letters. Why don\'t we just hand them in?'] }),
        S.close(f, { side: -1, t: 3, act: () => m.act(f, 'talk'), say: ['fitzy', 'There\'s no name on them. We need the computer they came out of, and that\'s in the back. Staff only.'] }),
        S.close(k, { side: -1, t: 1.6, say: ['mack', 'So how do I get in the back?'] }),
        S.two(f, k, { t: 3.2, act: () => m.act(f, 'point'), say: ['fitzy', 'Somebody quit this morning. They don\'t say quit. They say "graduated". There\'s an opening, and they\'ll take anybody who looks lost.'] }),
        S.close(k, { d: 1.4, t: 1.6, act: () => m.act(k, 'shrug'), say: ['mack', 'What do you mean, looks lost?'] }), S.close(f, { d: 1.4, t: 1.8, say: ['fitzy', 'Perfect. Do that face. Go.'] }),
      ], { face: d.yaw });
      if (m.me.car) await m.hold(m.walk(m.off(d, 0, -3), d.yaw)); m.drop('k'); await goIn(m, 'hi', 'Go in and get a job', 'Say as little as possible. They\'ll love it.');
    },
    async m => {
      m.free(m.has('f')); m.drop('f'); const { S } = m.cut, h = await room(m, 'hi', SHOP, -.6, -4.4, 0, 'You left your shift. They\'re calling it a journey.'), sage = h.sit(-1.35, -8.65, SOUTH, .95); thin(m, ['customer']); m.music('comedy');
      const mk = h.actor('mack', -1.3, -6.9, 0, { solid: false });
      await m.scene({ at: h.at(-1.3, -6.9), yaw: h.turn }, [
        S.close(sage, { h: 1.5, t: 2.6, say: ['sage', 'You\'re here about the opening. I felt an opening. Have you worked in retail?'] }), S.close(mk, { t: 1.8, say: ['mack', 'I stole a donut truck.'] }),
        S.close(sage, { h: 1.5, side: -1, t: 1.6, say: ['sage', 'Logistics. Beautiful.'] }),
        S.close(sage, { h: 1.5, t: 4, say: ['sage', 'Focus is for doing. Unfocus is for not doing. Sunday is for family. Pro is for being seen with. That\'s the training.'] }),
        S.close(mk, { side: -1, t: 1.8, say: ['mack', 'What if they don\'t know which one they want?'] }), S.close(sage, { h: 1.5, d: 1.4, t: 3, say: ['sage', 'They never know. They\'ll tell you about their mother. You bring the jar that\'s about their mother.'] }),
      ], { face: SOUTH + h.turn }); m.free(mk);
      const carry = hands(m, h), need = 6, set = [], pool = shuffle(WISH); for (const j of shuffle(Object.keys(JARS))) set.push(pool.splice(pool.findIndex(w => w[0] === j), 1)[0]); while (set.length < need) set.push(pool.pop()); const order = shuffle(set), spot = [-.15, -6.75]; let done = 0, wrong = 0, holding = '', who = null, wish = null, left = 0, long = 1, state = 'idle', pause = .4, tag = ''; const till = { jars: JARS, spot, h, get wish() { return state === 'ask' ? wish[0] : ''; }, get holding() { return holding; } };
      const tell = () => m.meter('sorry', { label: `Bad vibes ${wrong} of 3`, value: wrong / 3, tone: wrong > 1 ? 'bad' : 'warn' }), near = () => { const [x, z] = h.mine(); let best = '', d = 1.35; for (const [id, j] of Object.entries(JARS)) { const q = min(hypot(x - j[1][0], z - j[1][1]), hypot(x - j[2][0], z - j[2][1])) - (id === kept ? .3 : 0); if (q < d) { d = q; best = id; } } return kept = best; }; let kept = ''; tell(); for (const [id, j] of Object.entries(JARS)) h.prop('jar' + id, j[1][0], j[1][1] - .06, { y: .93, scale: 1.7 });
      const close = () => state === 'ask' && !!holding && who && m.far(who) < 1.75, b = m.button('jar', { label: 'Take a jar', icon: 'gear', when: () => state === 'ask' && !close() && !!near() && near() !== holding, run: () => { const j = near(); if (!j) return; holding = j; carry.take('jar' + j); m.sfx('tick', { rate: 1.4 }); m.goal('Hand it over', `You're holding ${JARS[j][0]} Or swap it.`); m.mark(who, { r: 1.2, icon: 'person', route: false }); } });
      const over = (ok, why) => { state = 'go'; m.unmark(); m.mute(); carry.drop(); holding = ''; if (ok) { done++; m.sfx('coin'); m.act(who, 'cheer'); m.chat([[SAID[wish[1]][0], pick(YES)]], 0); } else { wrong++; m.sfx('deny'); m.act(who, 'argue'); m.chat([[SAID[wish[1]][0], why]], 0); if (wrong === 2) m.chat([['sage', 'I\'m sensing some static. Let\'s breathe and get the next one right.']], .3); } tell(); m.meter('mood', null); const a = who; m.game.after(1.7, () => { if (a.freed) return; a.face(undefined); a.to(h.at(-1.8, -1.0), { speed: 1.8, stop: .4 }).then(() => m.free(a)); }); who = null; pause = 1.2; if (wrong > 2 && !m.bot) m.game.after(1.6, () => m.fail('You\'ve graduated. That means fired. They gave you a tote bag.', 'sage')); };
      m.button('give', { label: 'Hand it over', icon: 'heart', when: close, run: () => over(holding === wish[0], NO[holding]) });
      m.each(dt => {
        const j = near(), w = j ? 'Take ' + JARS[j][0] : ''; if (w && w !== tag) { tag = w; b.label(w); }
        if (state === 'idle' || state === 'go') { if ((pause -= dt) <= 0 && done + wrong < need + wrong && wrong < 3 && done < need) { wish = order[(done + wrong) % order.length]; who = h.actor(CUST[SAID[wish[1]][0]], -1.8, -1.1, .4, { solid: false }); who.to(h.at(...spot), { speed: 2.1, stop: .3 }); state = 'come'; } }
        else if (state === 'come') { if (!who.way || m.gap(who, h.at(...spot)) < .6) { state = 'ask'; who.halt(); who.face(m.me); m.act(who, 'talk'); long = left = (24 - done * 1.4) / m.ease; m.mute(); m.chat([SAID[wish[1]]], 0); m.goal('What do they really want?', `${done} of ${need} happy. Get a jar off a table.`); m.unmark(); } }
        else if (state === 'ask') { left -= dt; m.meter('mood', { label: 'Patience', value: max(0, left / long), tone: left / long < .3 ? 'bad' : 'good' }); if (left <= 0) over(false, 'I\'m going to go sit in my car. It listens.'); }
      });
      await m.until(() => done >= need, play(m, 'till', h.at(...spot), till, () => { if (state === 'ask') { holding = wish[0]; over(true); } })); m.v.wrong = wrong; m.meter('mood', null); m.meter('sorry', null); m.style = { score: 1 - wrong / 3, label: 'Bad vibes', text: String(wrong) }; await m.wait(1.4); m.mute();
      await m.talk([['sage', 'Eleven minutes. That\'s our longest shift this week. Here\'s your badge. You\'re team.'], ['mack', 'What\'s in the back?'], ['sage', 'I\'ve never asked. It felt like a boundary.']]);
      await h.use([2.0, -8.45], 'Badge in', { text: 'Get into the back office', sub: 'Your badge works now', icon: 'lock', r: 1.5 }); m.sfx('pass', { vol: .4 }); h.leaving = true;
    },
    async m => {
      const { S } = m.cut, G = m.game, h = createHouse(m, 'hi', { nodes: BACK }); stock(m); h.sit = (x, z, yaw, tall = 1) => ({ spot: h.at(x, z), yaw: yaw + h.turn, kind: 'person', height: 1.75 * tall }); await m.ui?.fade?.(true, .2); await h.stand(1.7, -10.2, -.5, Object.keys(h.place.doors)[0]); thin(m, ['customer']); await m.ui?.fade?.(false, .3); h.lock('You left without the pages. The walls are very disappointed.'); m.music('tension');
      const pr = h.prop('printer', .9, -11.85, { y: .02, yaw: PI, scale: 1.3 }), stand = [.9, -11.0]; void pr; m.chat([['fitzy', 'You\'re in? What\'s it look like? Is there a guy with a cat?'], ['mack', 'It\'s a desk and a whiteboard. The whiteboard says "Expansion".']], .3);
      await h.use([-1.0, -11.05], 'Read the screen', { text: 'Look at the computer', sub: 'Quietly', r: 1.4 }); const mk = h.actor('mack', -1.0, -10.95, 0, { solid: false });
      await m.scene({ at: h.at(-1.0, -11.0), yaw: h.turn }, [
        { from: [.5, 1.35, .1], to: [.25, 1.25, .35], look: [0, 1.0, .9], fov: 40, free: true, t: 3.2, say: ['mack', 'Complaints we sent. Barb, fourteen. Everybody else, zero.'] },
        S.close(mk, { t: 3, say: ['mack', 'There\'s a fifteenth half written. "dear state, now there is a cat." No capitals.'] }),
        S.close(mk, { side: -1, t: 3, say: ['fitzy', 'They want her shut so she\'ll sell! Print it, Mack! Print ALL of it!'] }),
      ], { face: .7 + h.turn }); m.free(mk);
      let done = 0, jam = false, next = 7, asked = 0, nerve = 0, busy = false, hum = 0, jams = 0; const print = { h, stand, get jam() { return jam; } }; m.goal('Print all fifteen', 'If it jams, thump it');
      const at = () => hypot(h.mine()[0] - stand[0], h.mine()[1] - stand[1]) < 1.5, thump = m.button('thump', { label: 'Thump the printer', icon: 'fist', when: () => jam && at() && !busy, run: () => { jam = false; m.sfx('punch', { vol: .5 }); m.goal('Print all fifteen', 'If it jams, thump it'); m.unmark(); } }); print.press = () => thump.press();
      const knock = async () => {
        busy = true; const q = KNOCK[asked++]; for (let i = 0; i < 3; i++) { m.sfx('punch', { vol: .25, rate: 1.5 }); await m.wait(.22); } const list = shuffle(q[1]), i = await m.choose('bram', q[0], list.map(l => l[0])), a = m.bot && !m.slow ? q[1].find(l => l[1]) : list[i]; if (!a[1]) { nerve++; m.sfx('deny', { vol: .5 }); m.meter('nerve', { label: `Bram's doubts ${nerve} of 2`, value: nerve / 2, tone: 'bad' }); }
        await m.talk([['bram', a[2]]]); if (nerve > 1 && !m.bot) { m.sfx('door'); m.fail('Bram opened the door. He wasn\'t angry. He was "curious", for forty minutes.', 'bram'); return; } busy = false; next = 5.5;
      };
      m.each(dt => {
        if (busy || m.cut.on) return; if (!jam) { done += dt / 27; if ((hum -= dt) <= 0) { hum = .5; m.sfx('tick', { vol: .35, rate: .5 + random() * .2 }); } if (jams < 2 && done > [.24, .68][jams]) { jams++; jam = true; m.sfx('deny'); m.goal('It\'s jammed', 'Thump it'); m.mark(h.at(...stand), { r: 1, icon: 'fist', route: false }); } }
        m.meter('pages', { label: `Page ${min(15, 1 + Math.floor(done * 15))} of 15`, value: min(1, done), tone: jam ? 'bad' : 'good' }); if ((next -= dt) <= 0 && asked < 3 && done < .97) { next = 99; knock().catch(() => {}); }
      });
      await m.until(() => done >= 1 && !busy, play(m, 'print', h.at(...stand), print, () => { if (jam) thump.press(); else done += .03; })); m.meter('pages', null); m.meter('nerve', null); m.sfx('coin'); m.chat([['fitzy', 'Stick \'em down your pants and walk out like you shit yourself!']], .1);
      await h.use([2.0, -10.0], 'Leave the office', { text: 'Get out of the office', sub: 'Pages first. Dignity later.', r: 1.3 }); h.leaving = true;
    },
    async m => {
      const { S } = m.cut, h = createHouse(m, 'hi', { nodes: SHOP }); stock(m); await m.ui?.fade?.(true, .2); await h.stand(1.95, -8.4, SOUTH, Object.keys(h.place.doors)[0]); await m.ui?.fade?.(false, .3); m.music('tension'); thin(m, ['bram']); let stir = 0; const bram = h.guard({ name: 'Bram', fig: 'm3', top: 0x17171a, low: 0x17171a, wear: 'plain', stance: 'behind' }, [[-1.3, -2.2, -2.6]], {}); void bram;
      const off = h.lock('You ran for it. With fifteen pages down your pants. They fell out.'); m.goal('Walk out', 'Don\'t rush. The pages crinkle.'); m.chat([['sage', 'Heading out? How are we feeling about the day?'], ['mack', 'Full.']], .3);
      m.each(dt => { if (m.cut.on) return; const v = abs(m.me.speed); stir = clamp(stir + (v > 1.75 ? dt * .62 * m.ease : -dt * .55), 0, 1); m.meter('crinkle', { label: 'Crinkling', value: stir, tone: stir > .5 ? 'bad' : 'warn' }); if (stir > .35) m.bark('bram', ['Is somebody opening chips?', 'You rustle. Are you okay?'], 6); if (stir >= 1 && !m.bot) m.fail('Page fifteen slid out of your pant leg. It was the one about the cat.', 'bram'); if (m.far(h.at(-1.8, -.4)) < 1.4) h.leaving = true; });
      await h.walk([-1.8, -.95], { text: 'Walk out the front', sub: 'Don\'t rush. The pages crinkle.', r: 1.1, done: () => !h.on || hypot(h.mine()[0] + 1.8, h.mine()[1] + .95) < 1.1 }); m.meter('crinkle', null); off(); m.mute(); m.free(bram.a); await outside(m, 'hi', h);
      const d = doorOf(m, 'hi'), f = m.actor('fitzy', m.off(d, 1.2, -3.2), d.yaw + PI), k = m.actor('mack', m.off(d, -.4, -3.6), d.yaw), c = m.actor(CRISP, m.off(d, .5, -5.0), d.yaw); f.face(c.spot); k.face(c.spot); c.face(k.spot);
      await m.scene(d, [
        S.two(k, c, { t: 2.8, music: 'comedy', act: () => m.act(k, 'talk'), say: ['mack', 'Fifteen letters. Same computer. They want Barb closed so they can buy her out.'] }),
        S.close(c, { t: 3, act: () => m.act(c, 'text'), say: ['crisp', 'They were typing number fifteen while I was standing in her shop. I was holding a brownie. I was happy.'] }),
        S.close(f, { side: -1, t: 1.8, act: () => m.act(f, 'shrug'), say: ['fitzy', 'So what happens to them?'] }),
        S.close(c, { side: -1, t: 3, say: ['crisp', 'False complaints are four thousand dollars each. I\'m going to go in there and count slowly.'] }),
        S.close(k, { side: -1, t: 1.6, say: ['mack', 'Which way round?'] }), S.close(c, { d: 1.35, t: 2.2, act: () => m.act(c, 'idle'), say: ['crisp', 'Both.'] }),
        S.two(f, k, { side: -1, t: 3.4, act: () => { f.face(k.spot); k.face(f.spot); m.act(f, 'laugh'); }, say: ['fitzy', 'Barb sent money. It\'s in a sock. There\'s also a sock in it for me, and I mean that literally, she knits.'] }),
      ], { fresh: m.v.seen ||= {}, face: d.yaw + PI });
    },
  ],
};

const HALL = [[-2.4, -1.0], [-2.3, -2.4], [-2.4, -4.4], [-2.3, -6.0], [.3, -5.6], [1.35, -6.05], [2.9, -5.6], [2.6, -3.2], [2.4, -1.6], [.3, -1.5], [-1.0, -.9], [.3, -4.6], [2.9, -4.7]];
const WAIT = {
  yellow: { at: [.34, -3.55, SOUTH], stand: [.34, -4.5], ticket: 88 }, outlet: { at: [.96, -2.9, 0], stand: [.96, -1.95], ticket: 76 }, fallon: { at: [-.28, -2.9, 0], stand: [-.28, -1.95], ticket: 67 },
};

const mike = {
  id: 'proofoflife', title: 'Proof of Life', by: 'fitzy', icon: 'heart', after: ['saver'], at: m => m.off(doorOf(m, 'clinic'), 0, -3.4), pitch: 'Mike needs his prescription. A computer says Mike is dead. Mike disagrees.', par: [380, 560], clean: [6, 14], pay: 1000, hard: 0.9, cap: 200, tod: 'day',
  moral: 'Status: pending. Aren\'t we all.', unlock: { id: 'tkey', text: 'T key. Looks like junk. Opens the grey door at every station. It\'s in Gadgets.' },
  end(m) { leaveBy('clinic')(m); if (m.v.paid) { const s = m.game.mods.places?.shops; if (s?.gear) { s.gear.tkey = 1; m.game.dirty(); m.game.emit('tkey', {}); } } },
  then: { id: 'aftermike', name: 'Mike', lines: [['mike', 'It\'s Mike. I\'m up and around, I\'m outside the clinic most days and up at Park Street when it\'s cold.'], ['mike', 'Come say hello. I hear everything in this town about an hour before it happens.']] },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, d = doorOf(m, 'clinic'), mk = m.get('mike', () => m.actor(MIKE, m.off(d, .9, -2.5), d.yaw + PI)), k = m.get('k', () => m.actor('mack', m.off(d, -.7, -3.3), d.yaw)); if (m.game.host.tod.mode === 'night') m.dark('day'); mk.face(k.spot); k.face(mk.spot);
      await m.scene(d, [
        { from: [-3.2, 1.6, -8.2], to: [-2, 1.7, -7.2], look: [.3, 1.6, 0], fov: 46, wide: true, t: 3, music: 'comedy', say: ['mike', 'You\'re Mack. You moved a police horse into a parking space. I had a good seat for that.'] },
        S.close(k, { t: 1.8, act: () => m.act(k, 'talk'), say: ['mack', 'Do I know you?'] }), S.close(mk, { side: -1, t: 3, act: () => m.act(mk, 'talk'), say: ['mike', 'Everybody knows me. Methadone Mike. My mother picked the second part. I picked the first, before somebody else did.'] }),
        S.close(mk, { t: 3.4, act: () => m.act(mk, 'point'), say: ['mike', 'My prescription\'s in there, in a paper bag, second shelf, name on it. I can see it. I\'ve been looking at it since nine this morning.'] }),
        S.close(k, { side: -1, t: 1.6, say: ['mack', 'So why don\'t they give it to you?'] }),
        S.two(mk, k, { t: 4, act: () => m.act(mk, 'shrug'), say: ['mike', 'New computer. There was another Michael Doyle, passed away in Worcester in 2009, and the computer figured, why keep two? So since Monday, I\'m dead.'] }),
        S.close(k, { d: 1.5, t: 1.6, say: ['mack', 'Did you tell them you\'re not?'] }), S.close(mk, { side: -1, d: 1.5, t: 2, say: ['mike', 'They said they hear that a lot.'] }),
        S.close(mk, { t: 3.8, say: ['mike', 'They shut at five. I haven\'t missed a day in six years, and I\'m not starting on account of a guy from Worcester. I\'ve got two hundred bucks. Don\'t haggle, you\'ll embarrass us both.'] }),
      ], { face: d.yaw });
      if (m.me.car) await m.hold(m.walk(m.off(d, 0, -3), d.yaw)); m.drop('k'); m.chat([['mike', 'You\'ll need a number. Everybody in there has a better one than you. That\'s not the end of the world, they all want something.']], .3); await goIn(m, 'clinic', 'Go into the clinic', 'It is 4:51');
    },
    async m => {
      m.free(m.has('mike')); m.drop('mike'); const h = await room(m, 'clinic', HALL, -2.2, -1.5, .1, 'You left the line. The line closed behind you like water.'); m.music('comedy');
      let told = false, aim = null, ticket = 0, serving = 58, beat = 0, form = false, power = false, call = 0; const got = new Set(), pace = 7.4 / m.ease; const line = { WAIT, h, get ticket() { return ticket; }, get serving() { return serving; }, get form() { return form; }, get power() { return power; }, has: id => got.has(id) };
      const c = m.clock(m.bot ? 400 : 150, 'Window shuts in', 'Five o\'clock. The blind came down so fast it made a wind.', 'denise'); const goal = () => m.goal(!ticket ? 'Take a number' : call ? 'That\'s you! Get to the window' : 'Trade for a lower number', ticket ? `You're ${ticket}. Now serving ${serving}.` : 'By the door'); goal();
      m.chat([['denise', 'Fifty-eight! Number fifty-eight! The screen\'s broken, so you have to listen!']], .8);
      const at = (p, r = 1.15) => hypot(h.mine()[0] - p[0], h.mine()[1] - p[1]) < r, swap = (id, to, lines) => { got.add(id); ticket = to; m.sfx('coin'); m.toast(`Number ${to}`, { icon: 'ticket', tone: 'good', ms: 1600 }); goal(); m.chat(lines, 0); };
      let busy = false; const talk = fn => async () => { if (busy) return; busy = true; m.mute(); try { await fn(); } finally { busy = false; } }, btn = (id, label, when, run, icon = 'speech') => m.button(id, { label, icon, when: () => !busy && when(), run: () => talk(run)().catch(() => {}) });
      const B = line.press = {};
      B.ticket = btn('num', 'Take a number', () => !ticket && at([-1.15, -1.2], 1.2), async () => { ticket = 214; m.sfx('tick'); goal(); await m.talk([['mack', 'Two hundred and fourteen. They\'re on fifty-eight.'], ['mike', 'Told you. Work the room.']]); }, 'ticket');
      B.yellow = btn('yel', 'Talk to him', () => ticket && !got.has('yellow') && at(WAIT.yellow.stand), async () => {
        if (!form) { await m.talk([['yellow', 'I\'m eighty-eight, but they won\'t take me without the form. Not the pink one. The pink one\'s for people who already filled out the wrong one.'], ['mack', 'So which one do you need?'], ['yellow', 'She said it was the color of my jacket. Then she looked at my jacket, and she sighed.']]); return; }
        if (form !== 'peach') { await m.talk([['yellow', form === 'white' ? 'That\'s the white one. That\'s for requesting the other ones.' : 'Green\'s for parking. Everybody here has a green one. It doesn\'t help.']]); form = false; return; }
        swap('yellow', 88, [['yellow', 'That\'s it! That\'s my jacket after a wash! Here, take eighty-eight. I\'ve got nowhere to be, that\'s how I got this good at it.']]);
      });
      B.forms = btn('frm', 'Check the forms', () => ticket && !got.has('yellow') && !form && at([-3.1, -2.6], 1.15), async () => { const l = ['A white one', 'A sort of peachy one', 'A green one'], i = m.bot && !m.slow ? 1 : await m.choose('mack', 'White, green, and one that used to be yellow before the sun got it.', l); form = ['white', 'peach', 'green'][i]; m.sfx('whoosh', { vol: .3 }); m.toast('Got a form', { icon: 'ticket', ms: 1300 }); }, 'question');
      B.outlet = btn('out', 'Talk to him', () => ticket && !got.has('outlet') && at(WAIT.outlet.stand), async () => {
        if (!power) { await m.talk([['outlet', 'Seventy-six. I\'d swap, honestly, but my mom\'s calling at five and I\'m on two percent. The only outlet\'s behind the fish.'], ['mack', 'Give me the charger.']]); power = 'cable'; return; }
        if (power === 'cable') { await m.talk([['outlet', 'It goes behind Gary. Don\'t unplug Gary.']]); return; }
        if (ticket > 90) { await m.talk([['outlet', 'You\'ve got two hundred and fourteen? I like you, but I don\'t like you THAT much. Get me something under a hundred.']]); return; }
        swap('outlet', 76, [['outlet', 'It\'s charging! Eighty-eight\'s fine, I just need to be here when she calls so I can say I\'m here.']]);
      });
      B.fish = btn('plg', 'Plug it in', () => power === 'cable' && at([-3.05, -4.4], 1.2), async () => { power = 'on'; m.sfx('pass', { vol: .3 }); await m.talk([['mack', 'Sorry, Gary. Thanks, Gary.']]); }, 'heart');
      B.fallon = btn('fal', 'Talk to her', () => ticket && !got.has('fallon') && at(WAIT.fallon.stand), async () => {
        if (ticket > 80) { await m.talk([['fallon', 'Sixty-seven, dear, and I\'m keeping it. Come back with something in the seventies. I\'m old, I\'m not a charity.']]); return; }
        const i = m.bot && !m.slow ? 1 : await m.choose('fallon', 'I\'ll swap if you finish my crossword. Six letters. "Won\'t move over, won\'t say sorry."', ['Dennis', 'Boston', 'Glacier']); if (i !== 1) { await m.talk([['fallon', i ? 'That\'s seven, sweetheart.' : 'That\'s my husband. It fits, but it\'s not a word.']]); c.add(-6); return; }
        swap('fallon', 67, [['fallon', 'Boston! Of course it is. Here, sixty-seven. I only come for the chairs.']]);
      });
      m.each(dt => {
        if (busy) return; if (!ticket) { if (!told && (beat += dt) > 1) { told = true; m.mark(h.at(-1.15, -1.25), { r: 1, icon: 'ticket', route: false }); } return; } if (told) { told = false; m.unmark(); }
        if (call > 0) { call -= dt; if (call <= 0) { call = 0; serving++; ticket = 215; got.clear(); form = false; power = power === 'on' ? 'on' : false; m.unmark(); m.sfx('deny'); m.chat([['denise', 'Going once! ...Gone. Next!']], 0); m.toast('Missed it. New number: 215', { icon: 'ticket', tone: 'bad', ms: 2600 }); goal(); } return; }
        if ((beat += dt) > (got.has('fallon') ? 1.1 : pace)) { beat = 0; serving++; if (serving === ticket) { call = 16; m.sfx('star'); m.chat([['denise', `Number ${serving}! ${serving}! Going once!`]], 0); m.mark(h.at(1.35, -6.1), { r: 1, icon: 'heart', route: false }); } goal(); }
        const next = got.has('fallon') ? null : got.has('outlet') ? WAIT.fallon : got.has('yellow') ? WAIT.outlet : WAIT.yellow; if (!call && next && aim !== next) { aim = next; m.mark(h.at(...next.stand), { r: .8, icon: 'ticket', route: false }); }
      });
      let up = false; B.window = m.button('win', { label: 'Go to window', icon: 'heart', when: () => call > 0 && at([1.35, -6.05], 1.3), run: () => { up = true; } }); await m.until(() => up, play(m, 'line', h.at(1.35, -6.05), line, () => { ticket ||= 67; up = true; })); c.off(); m.unmark(); m.v.left = c.left;
    },
    async m => {
      if (!m.again) {
      const { S } = m.cut, h = await room(m, 'clinic', HALL, 1.35, -5.9, 0, 'You left the window. There is no worse crime in there.'), den = h.sit(1.35, -7.65, SOUTH, .93), k = h.actor('mack', 1.0, -6.1, 0, { solid: false }), mk = h.actor(MIKE, 1.95, -6.05, -.2, { solid: false }); m.music('comedy'); k.face(den.spot); mk.face(den.spot);
      await m.scene({ at: h.at(1.35, -6.1), yaw: h.turn }, [
        S.close(den, { free: true, h: 1.52, fov: 42, d: 1.3, t: 2.6, say: ['denise', 'Michael Doyle. Oh, honey. It says here you passed away.'] }), beside(mk, 1.05, { t: 1.8, say: ['mike', 'It\'s been going around.'] }),
        S.close(den, { free: true, h: 1.52, fov: 42, d: 1.3, side: -1, t: 3.6, say: ['denise', 'I know you\'re alive, Mike, I\'ve known you six years. The computer hasn\'t. It wants a form eleven, with two people in the room who\'ve known the deceased ten years.'] }),
        beside(k, -1.05, { t: 1.6, say: ['mack', 'And then he\'s alive?'] }), S.close(den, { free: true, h: 1.52, fov: 42, d: 1.2, t: 2.4, say: ['denise', 'Then he\'s "pending". But I can hand a bag to pending.'] }),
        { from: [.15, 1.6, -2.35], to: [.1, 1.6, -2.15], look: [.1, 1.42, 0], fov: 36, wide: true, free: true, t: 4, act: () => { mk.face(k.spot); k.face(mk.spot); m.act(mk, 'talk'); }, say: ['mike', 'Duggan\'s arrested me eleven times, she\'ll know my face. And Lenny Pappas, up at Park Street. I pulled him off the tracks in \'98. He sends a fruitcake.'] },
        S.close(den, { free: true, h: 1.52, fov: 42, d: 1.3, side: -1, t: 2.4, say: ['denise', 'I can make a crossword last till five. I can\'t make it last till six.'] }),
      ], { face: SOUTH + h.turn }); m.free(k, mk); await outside(m, 'clinic', h);
      }
      m.indoors(null); stock(m); const G = m.game, d = doorOf(m, 'clinic'), lane = m.lane(m.off(d, 0, -9), d.yaw + EAST); await m.hold(m.mount(['taxi'])); await m.hold(m.drive(lane.spot, lane.yaw)); m.music('chase');
      const who = [{ id: 'duggan', def: 'duggan', at: { k: 'chinatown', x: 40, z: -290 }, icon: 'star', text: 'Pick up Sergeant Duggan', sub: 'She\'s writing tickets on Beach Street', in: [['duggan', 'Dead? I wrote him up Tuesday. ...Okay, don\'t say that in front of a judge.'], ['mack', 'We just need you to say you know him.'], ['duggan', 'Know him? I sent flowers to his mother. Drive.']] }, { id: 'lenny', def: LENNY, at: { k: 'common', x: 252, z: -92 }, icon: 'person', text: 'Pick up Lenny Pappas', sub: 'T inspector, Park Street', in: [['lenny', 'Mike\'s DEAD? He was here this morning! He told me my shoe was untied!'], ['duggan', 'He\'s not dead, Lenny. It\'s a computer thing.'], ['lenny', 'We had one of those. It thinks the Green Line is a rumor.']] }];
      const c = m.clock(235, 'Denise runs out of crossword in', 'Five o\'clock. Mike is dead until Thursday.', 'denise'); m.chat([['fitzy', 'You\'re driving a cab? Whose cab?'], ['mack', 'Mike knows a guy.'], ['fitzy', 'Of course Mike knows a guy.']], .8); let aboard = 0; m.onBump = v => { if (aboard && v > 3) m.bark('duggan', ['That\'s a citation. I\'m writing it down. My hand is shaking, but I\'m writing it down.', 'I\'ve been in chases smoother than this!', 'Two hands! TWO HANDS!'], 6); };
      for (const w of who) {
        const r = m.road(w.at), side = m.off(r, r.width / 2 + 1.4, 0), a = m.actor(w.def, side, r.yaw + WEST); if (w.id === 'duggan') m.act(a, 'text'); await m.go({ spot: r.spot }, { r: 11, slow: 5, car: true, text: w.text, sub: w.sub, icon: w.icon }); m.act(a, 'wave'); m.sfx('horn', { vol: .4 }); a.to(m.mine(), { speed: 3.6, stop: 1.6 }); let t = 0; m.goal('Hold still', 'Let them get in'); await m.until(dt => { t += dt; return t > .8 && (m.far(a) < 2.9 || t > 6) && abs(m.me.speed) < 2; }, { kind: 'hold' }); m.free(a); m.sfx('door'); aboard++; m.chat(w.in, .3);
      }
      await m.go({ spot: lane.spot }, { r: 12, slow: 6, car: true, text: 'Get them to the clinic', sub: 'Two witnesses, one cab', icon: 'heart' }); c.off(); m.onBump = null; m.v.late = c.left < 20; void G; await m.hold(m.walk(m.off(d, 0, -1.8), d.yaw));
    },
    async m => {
      const { S } = m.cut, h = await room(m, 'clinic', HALL, -1.9, -1.7, .3, 'You left. They were ONE stamp away.'), wait = [h.actor('duggan', 2.5, -5.7, -.4), h.actor(LENNY, .3, -5.4, .3), h.actor(MIKE, 1.35, -6.15, 0)]; wait[1].face(m.me); m.chat([['mike', 'There they are! Denise, don\'t touch that blind!']], .2);
      await h.use([.9, -5.0], 'Get him stamped', { text: 'Take them to window two', sub: 'It is 4:58', icon: 'heart', r: 1.6 }); m.mute(); m.free(...wait); const den = h.sit(1.35, -7.65, SOUTH, .93), k = h.actor('mack', .2, -5.7, .4, { solid: false }), mk = h.actor(MIKE, 1.5, -6.1, 0, { solid: false }), dug = h.actor('duggan', 2.5, -5.7, -.4, { solid: false }), len = h.actor(LENNY, .85, -5.0, .2, { solid: false }); m.music('comedy'); for (const a of [k, mk, dug, len]) a.face(den.spot);
      await m.scene({ at: h.at(1.35, -6.1), yaw: h.turn }, [
        { from: [-3.4, 1.7, -2.6], to: [-2.6, 1.65, -2.2], look: [.1, 1.3, .4], fov: 46, wide: true, free: true, t: 2.4, say: ['denise', 'Four fifty-nine! Do you two swear this is Michael Doyle?'] },
        beside(dug, 1.05, { t: 2.6, act: () => m.act(dug, 'talk'), say: ['duggan', 'I\'ve fingerprinted him eleven times. Twice on his birthday. It\'s him.'] }), beside(len, -1.1, { t: 2.2, act: () => m.act(len, 'point'), say: ['lenny', 'That\'s Mike. He\'s got my umbrella. I can see it. That\'s my umbrella.'] }),
        S.close(den, { free: true, h: 1.52, fov: 42, d: 1.3, t: 2.4, say: ['denise', 'And sir, I do have to ask. Are you alive?'] }), beside(mk, -1.05, { t: 2, act: () => m.act(mk, 'shrug'), say: ['mike', 'I\'ve had better offers. But yeah.'] }),
        S.close(den, { free: true, h: 1.52, fov: 42, d: 1.2, t: 2.2, act: () => m.sfx('punch', { vol: .4 }), say: ['denise', 'Stamped. Congratulations, everybody. It\'s a boy.'] }),
      ], { fresh: m.v.seen ||= {}, face: SOUTH + h.turn }); m.free(k, mk, dug, len); await outside(m, 'clinic', h);
      stock(m); const d = doorOf(m, 'clinic'), a = m.actor(MIKE, m.off(d, .8, -2.5), d.yaw + PI), b = m.actor('mack', m.off(d, -.6, -3.2), d.yaw), key = m.prop('tkey', m.off(d, .15, -2.85), { y: 1.18, yaw: .6, spin: .8, scale: 1.1 }); key.hide(true); a.face(b.spot); b.face(a.spot); const on = { spot: key.spot, yaw: d.yaw };
      await m.scene(d, [
        S.two(a, b, { t: 3, act: () => m.act(a, 'talk'), say: ['mike', 'Two hundred, like I said. And this. It looks like junk, so nobody\'s ever taken it off me.'] }),
        { from: { on, r: .5, u: 1.4, f: -.7 }, to: { on, r: .3, u: 1.32, f: -.55 }, look: { on, u: 1.19 }, fov: 36, free: true, t: 2.4, act: () => { key.hide(false); m.sfx('star'); }, say: ['mack', 'It\'s a bent key.'] },
        S.close(a, { side: -1, t: 4, act: () => key.hide(true), say: ['mike', 'It\'s a T key. Lenny\'s guys lost it in \'88, and it was cheaper to lose the paperwork than change the locks. There\'s a grey door by every station. Nobody looks at a grey door.'] }),
        S.close(b, { t: 1.8, say: ['mack', 'What\'s behind it?'] }), S.close(a, { t: 3.4, act: () => m.act(a, 'shrug'), say: ['mike', 'Every other grey door. Cops won\'t follow you down there, they think there\'s a smell.'] }),
        S.close(b, { side: -1, t: 1.4, say: ['mack', 'Is there a smell?'] }), S.close(a, { d: 1.4, t: 2, say: ['mike', 'Oh, it\'s terrible.'] }),
      ], { fresh: m.v.seen ||= {}, face: d.yaw + PI }); m.v.paid = true;
    },
  ],
};

export const GREEN = [inspection, vibe, mike];

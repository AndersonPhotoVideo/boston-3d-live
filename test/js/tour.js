export const TEST = /\/test\//.test(location.pathname);
export const SAVE = TEST ? 'masshole-test-1' : 'masshole-save-1';
const params = new URLSearchParams(location.search), want = params.get('see');

export async function openTour() {
  if (!TEST && !want || !want && location.hash) return null;
  try {
    const list = await (await fetch(new URL('../data/tour.json', import.meta.url), { cache: 'no-cache' })).json();
    const i = want ? list.findIndex(s => s.id === want) : 0;
    return i < 0 ? null : { list, i, at: list[i] };
  } catch (e) { console.warn('tour', e); return null; }
}

export function seat(G, s) {
  if (!s.mark) return;
  const p = G.here(s); G.state.seat = { ...G.state.seat, x: p.x, z: p.z, heading: s.yaw + p.turn };
}

const BITS = {
  fitzy: ['idle', "It's a donut truck, Mack! Nothing on it shuts! Me included!", 'laugh', 'dance', "He's gonna drive the house. Mack, he's driving the HOUSE.", 'point', 'shrug', 'walk', 'cheer', 'phone', 'text', 'guard', 'jab', 'punch', 'hook', 'wave'],
  dot: ['idle', 'Mack? Some bastard moved my cone.', 'point', "I shoveled that spot in the blizzard of '78. Pregnant. With a spoon.", 'shrug', 'laugh', 'walk', 'hands', 'phone', 'cheer', 'windup', 'punch', 'wave'],
};
const rest = s => new Promise(r => setTimeout(r, s * 1000));
async function perform(G, a, x, z, y, mine) {
  const S = Math.sin, K = Math.cos, at = (d, w) => G.there(x + S(y) * d + K(y) * w, z - K(y) * d + S(y) * w), on = () => crew === mine && !a.freed;
  for (let i = 0; on(); i = (i + 1) % BITS[a.who].length) {
    const b = BITS[a.who][i]; if (G.busy) { await rest(1); continue; }
    if (b === 'idle') await rest(3); else if (b === 'walk') { for (const [d, w, v] of [[4.4, -2.6, 1.2], [6.5, 1.6, 1.2], [3, .9, a.who === 'dot' ? 1.2 : 2.6]]) if (on()) await Promise.race([a.to(at(d, w), { speed: v }), rest(9)]); a.face('you'); await rest(.8); }
    else if (b.includes(' ')) { a.play('talk'); await Promise.race([G.mods.ui.say(a.who, b), rest(8)]); if (on()) a.play('idle'); await rest(.4); }
    else { const p = a.play(b), loop = await Promise.race([p.then(() => true), rest(.05)]); await Promise.race([loop ? rest(2.8) : p, rest(4)]); if (on()) a.play('idle'); await rest(.5); }
  }
}
let crew = [];
async function stage(G, s) {
  for (const a of crew) if (!a.freed) a.free(); crew = []; if (!s.fight && !s.show) return;
  const C = G.mods.cast, P = G.mods.places, me = G.state, S = Math.sin, K = Math.cos; await C.load(); for (let i = 0; i < 40 && !G.host.walker.hand(); i++) await new Promise(r => setTimeout(r, 250));
  const y = me.yaw, x = me.x, z = me.z;
  if (s.show) { const mine = crew = [C.spawn(s.show, { spot: G.there(x + S(y) * 3 + K(y) * .9, z - K(y) * 3 + S(y) * .9), yaw: y + Math.PI })]; mine[0].face('you'); if (s.with) { mine.push(C.spawn(s.with, { spot: G.there(x + S(y) * 3 + K(y) * 2, z - K(y) * 3 + S(y) * 2), yaw: y + Math.PI })); mine[1].face('you'); } perform(G, mine[0], x, z, y, mine); return; }
  const mine = crew, stock = () => { if (!P.owns(1) || P.arms.spare[1] < 45) P.arm(1, 90); };
  const wave = () => {
    for (const a of mine) if (!a.freed) a.free(); mine.length = 0; stock();
    for (let i = 0; i < s.fight; i++) { const d = 13 + i % 2 * 5, w = (i - (s.fight - 1) / 2) * 4.2; mine.push(C.spawn('goon', { spot: G.there(x + S(y) * d + K(y) * w, z - K(y) * d + S(y) * w), yaw: y + Math.PI })); }
    G.after(4, () => { if (crew === mine) mine.forEach((a, i) => { if (!a.freed && !a.down) C.brawl(a, { gun: i === 1, power: 5, leash: 40 }); }); });
  };
  stock(); G.host.walker.set(true); G.host.guns.pick(1); wave();
  for (let calm = 0; crew === mine;) {
    await rest(1); calm = mine.every(a => a.freed || a.down) ? calm + 1 : 0;
    if (calm >= 7 && crew === mine && !G.busy && !me.drive && Math.hypot(me.x - x, me.z - z) < 45) { calm = 0; wave(); }
  }
}

export function guide(G, tour) {
  const ui = G.mods.ui, bar = document.createElement('div'), name = document.createElement('button'), next = document.createElement('button');
  const css = document.createElement('style');
  css.textContent = `#tour{position:fixed;z-index:8;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;max-width:min(62vw,420px);border-radius:7px;overflow:hidden;background:#142328e6;color:#fff;font:600 13px/1.2 system-ui,sans-serif;box-shadow:0 1px 6px #0006}#tour button{all:unset;min-height:44px;padding:0 13px;cursor:pointer;display:flex;align-items:center;white-space:nowrap}#tour button:first-child{overflow:hidden;min-width:0}#tour span{overflow:hidden;text-overflow:ellipsis}#tour button:last-child{background:#ffb81c;color:#142328}#tour button:focus-visible{outline:2px solid #fff;outline-offset:-3px}html.titled #tour,html.menu #tour{display:none}@media (orientation:landscape){html:not(.titled):not(.menu):has(#tour) :is(#g-lane,#g-say){margin-top:50px}}@media (orientation:portrait){#tour{top:calc(max(8px,env(safe-area-inset-top)) + 96px)}}`;
  bar.id = 'tour'; name.append(document.createElement('span')); next.textContent = 'Next'; next.setAttribute('aria-label', 'Go to the next change'); bar.append(name, next);
  document.head.append(css); document.body.append(bar);
  let busy = false;
  const sky = s => { const tod = G.host.tod; tod.pace?.(s.rate || 1); if (s.time || tod.running) tod.set(s.time || 'golden', true, false); else tod.rest(undefined, true); if (s.at !== undefined && tod.running) tod.run(true, s.at); };
  const label = () => { name.firstChild.textContent = `${tour.i + 1}/${tour.list.length}  ${tour.at.title}`; name.setAttribute('aria-label', `Now at ${tour.at.title}. Choose another change`); };
  async function to(i) {
    if (busy) return; if (G.busy) { ui?.toast?.('Finish or quit this job first.', { icon: 'flag', tone: 'bad' }); return; }
    busy = true; tour.i = (i + tour.list.length) % tour.list.length; const s = tour.at = tour.list[tour.i]; label();
    try {
      await ui?.fade?.(true, .25); sky(s);
      if (G.state.drive) G.host.exitDrive();
      if (s.inside) { ui?.hush?.(); await G.host.visit(s.inside); if (s.stand) G.host.inside.stand(...s.stand); }
      else { await G.teleport({ k: s.k, x: s.x, z: s.z }, s.yaw); if (s.pitch !== undefined) window.boston.state.pitch = s.pitch; if (s.car) { seat(G, s); await G.host.enterDrive(); } }
      stage(G, s).catch(e => console.error('tour', e));
      const u = new URL(location.href); u.searchParams.set('see', s.id); u.hash = ''; history.replaceState(null, '', u);
      if (s.note) ui?.toast?.(s.note, { icon: 'flag', ms: 5200 });
    } catch (e) { console.error('tour', e); } finally { await ui?.fade?.(false, .35); busy = false; }
  }
  next.onclick = () => to(tour.i + 1);
  name.onclick = async () => { const i = await ui.ask('What changed', tour.list.map(s => ({ label: s.title, sub: s.note || '' })), { close: 'Stay here' }); if (Number.isInteger(i) && i >= 0 && tour.list[i]) to(i); };
  const door = G.mods.places?.shops?.mem; if (door) Object.assign(door.carded ||= {}, { hi: 1, barbs: 1 });
  label(); sky(tour.at); if (tour.at.fight || tour.at.show) stage(G, tour.at).catch(e => console.error('tour', e));
  if (tour.at.note) G.after(2, () => ui?.toast?.(tour.at.note, { icon: 'flag', ms: 5200 }));
  return { to, get at() { return tour.at; } };
}

import { pick } from './story-kit.js';

export const FAILS = ['Nobody saw. Everybody saw.', 'Go get a coffee. Think about it.', 'Nana is not mad. She is worse.', 'There is always Connecticut.'];
export const NAGS = {
  fitzy: [['fitzy', 'Mack! Where are you? It\'s "%". It has to be today.'], ['fitzy', 'I already told a guy we\'d do it. "%". So we kind of have to.'], ['fitzy', 'I\'m on the corner like somebody stood me up. "%", Mack. Come on.']],
  dot: [['dot', 'Mack, it\'s Nana. "%". And wear a hat.'], ['dot', 'I made too much lasagna. Come eat, and then "%".'], ['dot', 'The cone and I are waiting. "%", sweetheart.']],
  prof: [['prof', 'Your assignment, "%", is late. I have started marking you absent.'], ['prof', 'I have calculated the odds on "%". Bring a helmet.']],
};
export const FINDS = [['fitzy', 'Nothing today. You want to sit on Nana\'s stoop and judge people\'s parking?'], ['dot', 'Sunday dinner is at two. It is always Sunday.'], ['prof', 'Gerald asked about you. Well. He bit your photograph.']];

const ROLL = [['MASSHOLE', 'A true story, except all of it'], ['Mack', 'played by You'], ['Fitzy', 'on loan from a holding cell'], ['Nana Dot', 'did her own stunts'], ['The Prof', 'has tenure, so tough'], ['Gerald', 'as Himself. He bit the director.'], ['Sgt. Duggan', 'is still on hold'], ['Biscuit', 'gluten full'], ['The Bridge', 'as The Bridge. Undefeated.'], ['Donuts harmed', '1,919'], ['Turn signals used', '0'], ['No oats', 'were spared'], ['Map and photos', 'see the city credits page'], ['Made in Boston', 'Sorry about the parking']];
export async function credits(G, kit) {
  const el = document.createElement('div'); el.id = 'storyRoll'; el.style.cssText = 'position:fixed;inset:0;z-index:58;overflow:hidden;pointer-events:none;color:#fff;text-align:center;font:600 clamp(17px,2.6vmin + 6px,26px)/1.35 system-ui,sans-serif;text-shadow:0 2px 6px #000,0 0 14px #000;background:linear-gradient(90deg,#0000,#0007 50%,#0000)';
  const list = document.createElement('div'); list.style.cssText = 'position:absolute;left:8%;right:8%;top:100%;will-change:transform'; for (const [i, [a, b]] of ROLL.entries()) { const d = document.createElement('div'); d.style.margin = i ? '0 0 1.7em' : '0 0 2.6em'; const x = document.createElement('div'), y = document.createElement('div'); x.textContent = a; y.textContent = b; x.style.cssText = i ? 'color:#ffd24a;font-size:1.15em' : 'color:#ffd24a;font-size:2.6em;font-weight:900;letter-spacing:.02em'; y.style.opacity = .92; d.append(x, y); list.append(d); }
  el.append(list); document.body.append(el); kit.begin(); kit.music('victory'); const S = kit.cut.S, at = { at: kit.mine(), yaw: G.me.yaw - G.here(kit.mine()).turn }, cast = ['dot', 'fitzy', 'prof', 'duggan', 'redcoat', 'mascot', 'chip', 'mack'].map((w, i) => kit.actor(w, kit.off({ spot: at.at, yaw: at.yaw }, -4.2 + i * 1.2, 7 + (i % 2)), at.yaw + Math.PI)); cast.forEach((a, i) => kit.act(a, i % 3 ? 'dance' : 'floss')); const goose = kit.actor('goose', kit.off({ spot: at.at, yaw: at.yaw }, 0, 5.4), at.yaw + Math.PI); void goose;
  let t = 0; const total = 31; const off = kit.each(dt => { t += dt; list.style.transform = `translateY(${-(t / total) * (list.offsetHeight + innerHeight)}px)`; });
  try { await kit.cut.run(at, [S.orbit([0, 1.2, 7.4], { r: 8, h: 1.7, a: 150, b: 215, t: 11, fov: 46, wide: true }), { from: [0, 2, -1], to: [0, 30, -22], look: [0, 1.2, 8], fov: 50, t: 12, free: true, wide: true }, S.orbit([0, 24, 30], { r: 60, h: 44, a: 180, b: 235, t: 9, fov: 52, free: true })], {}); } finally { off(); el.remove(); kit.stop(null); kit.scrub(); kit.music(null); }
}
export async function hook(G, kit) {
  if (!G.claim('cut')) return; kit.begin();
  try {
    const at = kit.mine(), y = G.me.yaw - G.here(at).turn, r = kit.road(at), b = { spot: at, yaw: y }, car = kit.car(['sedan', 'comm-coupe', 'hatch'], kit.off(r, r.width / 2 - 1.4, 9), r.yaw, { paint: '#101114' }), cone = kit.prop('cone', kit.off(r, r.width / 2 + .4, 5), { yaw: 1 }), dot = kit.actor('dot', kit.off(r, r.width / 2 + 2.2, 6)); cone.mesh.rotation.z = 1.45; dot.face(car.spot); const S = kit.cut.S; void b; kit.sfx('phone');
    await kit.cut.run({ at: dot.spot, yaw: r.yaw }, [S.close(dot, { t: 2.6, music: 'tension', act: () => kit.act(dot, 'phone'), say: ['dot', 'Mack. Some bastard moved my cone.'] }), { from: { on: car, r: 2.4, u: .7, f: -4.6 }, to: { on: car, r: 1.4, u: .8, f: -3.6 }, look: { on: car, u: .7 }, fov: 36, t: 2.8, say: ['dot', 'New York plates.'] }, S.close(dot, { side: -1, d: 1.25, t: 2.4, music: 'heist', say: ['dot', 'Get the goose.'] })]);
  } finally { kit.stop(null); kit.scrub(); kit.music(null); G.release('cut'); }
  G.mods.ui?.banner?.('Free play', 'Everything is open. Everybody knows your name. Not in a good way.', { tone: 'info' }); void pick;
}

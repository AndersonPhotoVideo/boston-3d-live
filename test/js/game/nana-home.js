export function createNanaHome(G, P) {
  let here = null, was = null, list = null;
  const crowd = () => G.host.inside?.crowd;
  const dishes = [];
  function shift() {
    const p = G.host.inside?.on?.place, C = G.mods.cast;
    const working = C && p?.id === 'nana' && !G.busy && G.mods.story?.save.done.overkill && new Date().getDay() === 0;
    if (!working) { for (const a of dishes.splice(0)) a.free(); return; }
    if (dishes.length) return;
    for (const [who, x] of [['chip', .06], [{fig:'m4',size:1.1,top:0x282f41,low:0x212638,wear:'stripes'}, 1.04]]) {
      const z = -6.13, c = Math.cos(p.turn), s = Math.sin(p.turn);
      const actor = C.spawn(who, {spot:{k:p.home,x:p.x+x*c-z*s,z:p.z+x*s+z*c},yaw:p.turn+(x<.5?.37:-.37),indoors:true,solid:false,floor:()=>p.y});
      actor.play('stir'); dishes.push(actor);
    }
  }
  function leave() { for (const a of dishes.splice(0)) a.free(); if (here && !here.freed) here.free(); if (was && list && crowd()?.folk === list) list.push(was); here = was = list = null; }
  function tick() {
    shift();
    if (P.now?.id !== 'nana') { if (here) leave(); return; }
    const C = G.mods.cast; if (!C) return;
    if (here) { const twin = C.actors.some(a => a !== here && !a.freed && a.who === 'dot' && a.indoors); here.hidden = twin; return; }
    if (G.busy && !P.busy) return;
    const folk = crowd()?.folk, a = folk?.find(q => q.pin?.id === 'dot'); if (!a || !a.warm || !C.people?.D) return;
    const y = a.y; here = C.spawn('dot', { spot: G.there(a.x, a.z), yaw: a.h - G.here(G.there(a.x, a.z)).turn, indoors: true, floor: () => y, solid: false }); here.prop = ''; here.play('stir'); here.gaze = null;
    was = a; list = folk; folk.splice(folk.indexOf(a), 1); if (a.hat) a.hat.visible = false;
  }
  return { tick, leave, get actor() { return here; } };
}

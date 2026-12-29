export function createNanaHome(G, P) {
  let here = null, was = null, list = null;
  const crowd = () => G.host.inside?.crowd;
  function leave() { if (here && !here.freed) here.free(); if (was && list && crowd()?.folk === list) list.push(was); here = was = list = null; }
  function tick() {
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

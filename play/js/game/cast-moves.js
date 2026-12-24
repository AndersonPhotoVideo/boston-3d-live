import { moves, start, tick, player, loadMoves } from '../life/people-clips.js';

const loose = a => (!a.stance || a.stance === 'loose') && !a.mind;
const MOVES = {
  dance: { of: ['disco', 'groove', 'hips', 'pump'], keep: 2, fade: .4 },
  talk: { of: ['talk1', 'talk2', 'talk3', 'talk4'], fade: .35 },
  argue: { of: ['argue1', 'argue2', 'argue3'], fade: .4 },
  text: { of: ['text'], prop: 'phone', fade: .4, when: a => a.B?.name !== 'm5' },
  idle: { of: ['idle1', 'idle2', 'idle3'], fade: .6, when: loose },
  drunk: { of: ['drunk', 'dizzy'], fade: .5 },
  laugh: { of: ['laugh', 'laugh2'], fade: .35 },
  win: { of: ['win'], fade: .3 },
  shrug: { of: ['shrug'], fade: .2, rate: 1.3 },
  hurt: { of: ['hit1', 'hit2'], fade: .06, rate: 1.4 },
  dizzy: { of: ['dizzy'], fade: .35, rate: 1.4 },
};
export { loadMoves };

export function moving(a, dt) {
  const by = moves.by; if (!by) return;
  const name = a.act || (a.base === 'idle' && a.prop === 'phone' ? 'text' : a.base), M = MOVES[name], m = a.move ||= player(), n = M?.of.length;
  const on = !!M && !a.oldMoves && !a.mount_ && !a.sitTo && a.sit < .05 && a.v < .3 && !a.way && (!a.prop || M.prop === a.prop) && (!M.when || M.when(a)) && !!by[M.of[0]];
  if (on) {
    const again = a.moveOf !== name || m.k === 0 || a.act && a.actT < a.moveT;
    if (again) { a.moveN = ((a.moveN ?? Math.floor(a.seed * 7.3)) + 1) % n; start(m, M.of[a.moveN], M.fade); m.rate = M.rate || 1; }
    else if (!a.act && m.u === 1 && m.t > (m.c.loop ? m.c.len * M.keep : m.c.len - .5)) { a.moveN = (a.moveN + 1) % n; start(m, M.of[a.moveN], .5); }
    a.moveOf = name; a.moveT = a.actT;
  } else if (m.k === 0) { a.moveOf = null; return; }
  tick(m, on, dt);
}

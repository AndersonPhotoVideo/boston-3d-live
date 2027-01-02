const pick = (list, roll) => list[Math.min(list.length - 1, Math.floor(roll() * list.length))];

export const FLOWS = [
  ['lead', 'straight', 'lefthook'], ['lead', 'bodyhead', 'backfist'], ['onetwo', 'elbow', 'hipthrow'], ['lead', 'straight', 'kneeup'],
  ['onetwo', 'lefthook', 'sweep'], ['straight', 'lefthook', 'backfist'], ['lead', 'onetwo', 'hipthrow'], ['bodyhead', 'straight', 'sweep'],
];
export const ENDS = ['backfist', 'hipthrow', 'sweep', 'kneeup'];
export const COUNTERS = ['elbow', 'kneeup', 'lefthook', 'straight'];
export const DODGES = { jab: ['slipl', 'slipr', 'pullback'], punch: ['slipl', 'slipr', 'sliphook', 'pullback', 'weave'], hook: ['weave', 'duckup', 'duckknee'], swing: ['weave', 'duckup', 'duckknee'] };
export const GRABS = new Set(['hipthrow', 'sweep', 'duckknee', 'elbow']);

export function createBoxer({ roll = Math.random, has = () => true } = {}) {
  let flow = null, step = 0, lastFlow = -1, lastEnd = '', lastDodge = '', rest = 0;
  const fresh = (list, last) => { const ok = list.filter(n => n !== last && has(n)); return ok.length ? pick(ok, roll) : list.find(has) || ''; };
  const begin = () => { const ids = FLOWS.map((_, i) => i).filter(i => i !== lastFlow); lastFlow = pick(ids, roll); flow = FLOWS[lastFlow]; step = 0; };
  return {
    next({ late = false, weak = false, open = false, grab = true } = {}) {
      const allowed = n => has(n) && (grab || !GRABS.has(n));
      if (open) { step = flow ? Math.max(step, 1) : 0; const n = fresh(COUNTERS.filter(allowed), lastEnd); if (n) return lastEnd = n; }
      if (weak && flow && step > 0 && !late) { const n = fresh(ENDS.filter(allowed), lastEnd); flow = null; if (n) return lastEnd = n; }
      if (late || !flow || step >= flow.length) begin();
      for (let i = 0; i < flow.length; i++) { const n = flow[step++ % flow.length]; if (allowed(n)) { if (ENDS.includes(n)) lastEnd = n; return n; } }
      return '';
    },
    dodge(kind, { clock, near = true, busy = false, grab = true, crowd = 1 } = {}) {
      if (busy || clock < rest || !near) return '';
      if (roll() > (crowd > 2 ? .6 : .75)) { rest = clock + .5; return ''; }
      const n = fresh((DODGES[kind] || DODGES.punch).filter(x => grab || !GRABS.has(x)), lastDodge); if (!n) return '';
      lastDodge = n; rest = clock + 1.1; return n;
    },
    drop() { flow = null; step = 0; },
  };
}

let ctx = null, asked = -1e9, wait = 1000, heard = -1, moved = 0, tapped = false;
const nudge = t => { asked = t; ctx.resume().catch(() => {}); };
const frozen = t => ctx.currentTime === heard && t - moved > 3000;

export const speaker = {
  get ctx() { return ctx; },
  open() {
    const A = window.AudioContext || window.webkitAudioContext, t = performance.now();
    if (ctx && (ctx.state === 'closed' || tapped && frozen(t) && t - asked > 1000)) { if (ctx.state !== 'closed') ctx.close().catch(() => {}); ctx = null; }
    if (ctx) { if ((ctx.state !== 'running' || frozen(t)) && t - asked > 1000) { tapped = true; nudge(t); } return ctx; }
    if (!A || navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch {}
    try { ctx = new A({ latencyHint: 'interactive' }); } catch { return null; }
    asked = moved = t; heard = -1; wait = 1000; tapped = false;
    return ctx;
  },
  check() {
    if (!ctx || document.hidden) return;
    const t = performance.now();
    if (ctx.currentTime !== heard) { heard = ctx.currentTime; moved = t; wait = 1000; tapped = false; return; }
    if (ctx.state === 'closed' || t - moved < 500 || t - asked < wait) return;
    wait = Math.min(wait * 2, 16000); nudge(t);
  },
};

document.addEventListener('visibilitychange', () => {
  if (!ctx || ctx.state === 'closed') return;
  if (document.hidden) ctx.suspend().catch(() => {});
  else { moved = performance.now(); tapped = false; nudge(moved); }
});

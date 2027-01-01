const LEAST = .7, MOST = 1.5, NOTCH = .05, START = 1.2, PACE = 1000 / 30, KEPT = 'boston.sharp';
const LIDS = [MOST, MOST, MOST, 1.2, 1, .9];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const at = (list, q = .5) => { if (!list.length) return 0; const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
const mean = list => list.reduce((n, v) => n + v, 0) / (list.length || 1);

export function paceOf(params, saved) {
  const asked = params.get('fps');
  if (asked === '30') return '30';
  if (asked === '60' || asked === 'free') return 'free';
  if (asked === 'auto') return 'auto';
  return saved?.pace || (saved?.steady === true ? '30' : 'auto');
}

export function createGovernor({ post, light, renderer, camera, params, mobile, saved = () => null, busy = () => false, loading = () => false }) {
  const asked = params.get('sharp'), pinned = Number(asked) > 0 ? clamp(Number(asked), LEAST, MOST) : 0;
  const forced = params.has('ease') ? clamp(Math.round(Number(params.get('ease')) || 0), 0, 5) : -1, haste = clamp(Number(params.get('haste')) || 1, 1, 20);
  const free = mobile && post.scales && !pinned, bell = new MessageChannel(), eye = camera.position.clone(), way = camera.quaternion.clone();
  const kept = () => { try { return clamp(Number(localStorage.getItem(KEPT)) || START, LEAST, MOST); } catch { return START; } };
  let size = pinned || (free ? kept() : START), noted = size, wentAt = -1e9, due = 0, capped = false, shown = 0;
  let last = null, quiet = 0, beatAt = 0, frames = [];
  const beats = [];
  let movedAt = 0, raisedAt = -1e9, lid = MOST, lidTill = 0, lids = 0, trial = null, back = 0, backGap = 0, deaf = 0, deafs = 0, pressedAt = 0;
  let calmAt = 0, trials = 0, freedAt = -1e9, coolTill = 0, misses = 0;
  let loadAt = 0, loadEnd = -1e9, rushed = false;
  let bucket = [], bucketAt = 0, heat = 0, heatAt = 0, weak = 0, weakAt = 0, taps = 4;
  const costs = [], base = [];
  bell.port1.onmessage = e => { if (last && last.id === e.data) last.idle = performance.now(); };
  const mark = text => window.blackbox?.mark(text);
  const ease = () => forced >= 0 ? forced : Math.max(heat, weak);
  const mode = () => mobile ? paceOf(params, saved()) : 'free';
  const holding = m => m === '30' || m === 'auto' && capped;

  const settle = now => { lid = Math.max(LEAST, size - NOTCH); lids = Math.min(lids + 1, 5); lidTill = now + 40000 * 2 ** lids; };
  function fit(v) { size = clamp(Math.round(v / NOTCH) * NOTCH, LEAST, MOST); post.size(size); }
  if (post.scales) post.size(size);

  function wait(now) {
    if (!holding(mode())) { due = 0; return false; }
    if (now < due - 5) return true;
    due = Math.max(due + PACE, now);
    return false;
  }

  function open(now) {
    const t = performance.now(), p = last;
    const turned = Math.abs(way.dot(camera.quaternion)), leapt = eye.distanceToSquared(camera.position) > 150 || turned < .92;
    if (turned < .999999 || eye.distanceToSquared(camera.position) > 4e-5) wentAt = now;
    eye.copy(camera.position); way.copy(camera.quaternion);
    if (loading()) { loadAt ||= now; loadEnd = now; } else if (now - loadEnd > 3000) loadAt = 0;
    rushed = !!loadAt && now - loadAt > 4000;
    if (leapt || busy() || loadEnd === now && !rushed) { quiet = now + 1500; frames = []; }
    if (p?.done) {
      const gap = now - p.now;
      if (gap > 250) { quiet = Math.max(quiet, now + 600); frames = []; }
      else if (now > quiet && gap > 0) frames.push([gap, p.done - p.at, Math.min(gap, (p.idle || t) - p.at), p.calls]);
    }
    last = { id: ++shown, now, at: t, done: 0, idle: 0, calls: 0 };
    if (now - beatAt > 500) { beatAt = now; if (frames.length > 5) judge(now); }
    const want = ease() >= 2 ? 2 : 4;
    if (taps !== want && post.taps) { taps += clamp(want - taps, -.02, .02); post.taps(taps); }
    light.rest = ease() >= 1 ? 1 : 0;
  }
  function close() {
    if (!last) return;
    last.done = performance.now(); last.calls = renderer.info.render.calls;
    bell.port2.postMessage(last.id);
  }

  function judge(now) {
    const col = i => frames.map(f => f[i]), gaps = col(0);
    const b = { at: now, rushed, gap: mean(gaps), high: at(gaps, .85), script: at(col(1)), full: at(col(2)), top: at(col(2), .9), cost: at(col(1)) / (at(col(3)) + 150) };
    frames = [];
    beats.push(b); if (beats.length > 16) beats.shift();
    warmth(now, b);
    if (mode() === 'auto') cadence(now); else if (capped) capped = false;
    if (free) picture(now, b);
  }

  function picture(now, b) {
    const beat = holding(mode()) ? PACE : 1000 / 60, near = beats.slice(-3), gap = mean(near.map(q => q.gap)), script = mean(near.map(q => q.script)), full = mean(near.map(q => q.full));
    if (near.length < 3 || near[0].at < now - 4000) return;
    if (size !== noted && now - movedAt > 8000) { noted = size; try { localStorage.setItem(KEPT, size.toFixed(2)); } catch {} }
    const going = now - wentAt < 250;
    if (now > lidTill) lid = MOST;
    const late = gap > beat * 1.15, wall = Math.max(1, Math.ceil(script * 1.15 / beat)) * beat, pressed = gap > wall * 1.15 && gap - script > 7, sure = pressed && full < gap * .75;
    const filled = late && !pressed && gap - full < 4, unsure = late && !pressed && gap - full > 7, prompt = gap < beat * 1.06 && mean(near.map(q => q.high)) < beat * 1.35;
    const roof = Math.min(LIDS[ease()], filled ? 1.35 : MOST, lid);
    const since = now - movedAt, step = d => { fit(size + d * NOTCH); movedAt = now; };
    if (back) {
      if (since < 1600 || !going) return;
      if (gap > backGap * 1.08) { back = 0; if (size > LEAST + .001) step(-1); }
      else if (size + .001 < Math.min(back, LIDS[ease()])) step(1);
      else back = 0;
      return;
    }
    if (size > LIDS[ease()] + .001) { if (since > 900) step(-1); return; }
    if (pressed) pressedAt = now; else if (now - pressedAt > 2500) trial = null;
    if (trial && trial.down < 2) trial.gap = Math.max(trial.gap, gap);
    if (pressed && now > deaf) {
      if (now - raisedAt < 6000) { settle(now); raisedAt = -1e9; }
      if (since < (sure ? 900 : 2400)) return;
      if (size <= LEAST + .001) {
        const down = trial?.down || 0;
        if (down ? gap > trial.gap * .94 : Math.abs(gap - PACE) < 1.5) { back = down ? trial.size : START; backGap = gap; deafs = Math.min(deafs + 3, 5); deaf = now + 30000 * 2 ** deafs; trial = null; }
        else if (down) trial = { size, gap, down: 0 };
        return;
      }
      if (b.rushed) return;
      trial ??= { size, gap, down: 0 };
      if (trial.down >= (Math.abs(gap - PACE) < 1.5 ? 10 : 5)) {
        if (gap > trial.gap * .94) { back = trial.size; backGap = gap; deafs = Math.min(deafs + (trial.down >= 10 ? 3 : 1), 5); deaf = now + 30000 * 2 ** deafs; trial = null; return; }
        trial = { size, gap, down: 0 };
      }
      trial.down++; step(-1);
      return;
    }
    if (unsure && size > START + .001 && since > 2400) { settle(now); step(-1); return; }
    if ((prompt || filled) && size + NOTCH <= roof + .001 && since > 1600 && going) { step(1); raisedAt = now; }
  }

  function cadence(now) {
    const n = beats.length;
    if (n < 12) return;
    const gap = at(beats.map(b => b.gap)), high = at(beats.map(b => b.high), .8), top = at(beats.map(b => b.top), .8), hot = heat >= 3;
    if (!capped) {
      const jumpy = gap > 20.5 && gap <= 29, meets = high <= 31.5 && top <= 28;
      if (now > coolTill && meets && (jumpy && now - movedAt > 3000 || hot && top > 14)) {
        capped = true; calmAt = 0; misses = 0; beats.length = 0;
        trials = now - freedAt < 25000 ? Math.min(trials + 1, 5) : Math.max(0, trials - 1);
        mark('holding 30');
      }
      return;
    }
    if (at(beats.slice(-8).map(b => b.gap)) > 37) { capped = false; coolTill = now + 20000 * 2 ** misses; misses = Math.min(misses + 1, 4); beats.length = 0; mark('letting frames run, 30 was too much'); return; }
    if (top > (hot ? 14 : 14.5)) { calmAt = 0; return; }
    calmAt ||= now;
    if (now - calmAt > 6000 * 2 ** trials) { capped = false; freedAt = now; beats.length = 0; mark('letting frames run'); }
  }

  function warmth(now, b) {
    if (forced >= 0 || !mobile) return;
    bucket.push(b); bucketAt ||= now;
    if (now - bucketAt < 10000 / haste || bucket.length < 3) return;
    const cost = at(bucket.map(q => q.cost)), gap = at(bucket.map(q => q.gap)), load = at(bucket.map(q => q.full));
    bucket = []; bucketAt = now;
    if (base.length < 30) base.push(cost);
    costs.push([cost, gap, load]); if (costs.length > 5) costs.shift();
    if (base.length < 6 || costs.length < 5) return;
    const ratio = at(costs.map(c => c[0])) / at(base, .25), slow = at(costs.map(c => c[1])), light = at(costs.map(c => c[2])) < 14, was = ease();
    if (now - heatAt > 40000 / haste) {
      if (ratio > 1.35 && slow > 18 && !light && heat < 5) { heat++; heatAt = now; }
      else if ((ratio < 1.15 || light) && heat > 0) { heat--; heatAt = now; }
    }
    if (now - weakAt > 60000 / haste) {
      if (slow > 34 && weak < 2) { weak++; weakAt = now; }
      else if (slow < 27 && weak > 0) { weak--; weakAt = now; }
    }
    if (ease() !== was) mark(`easing ${was} to ${ease()}`);
  }

  return {
    wait, open, close,
    get size() { return post.scales ? size : 1; }, get capped() { return holding(mode()); }, get ease() { return ease(); }, get heat() { return heat; }, get weak() { return weak; }, get mode() { return mode(); }, get last() { return beats.at(-1) || null; },
    get brief() { const m = mode(); return [post.scales ? size.toFixed(2) : 'full', m === 'auto' ? capped ? 'auto 30' : 'auto' : m, ease(), Math.round(beats.at(-1)?.script || 0), Math.round(beats.at(-1)?.full || 0), renderer.info.render.calls, Math.round(renderer.info.render.triangles / 1000)]; },
  };
}

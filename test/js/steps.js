// Long builds in small steps, so the page keeps drawing while a district loads behind the one on screen.
// A builder written as a generator says `yield` wherever it may stop for a frame, or `yield promise` to wait for it.
//   finish(steps)          runs it to the end at once and returns its result (what the plain create*() functions do)
//   pace(steps, budget)    runs it a stretch at a time: once `budget()` ms of the frame have gone it waits for the next
//                          frame. budget is read again at every stop, so a caller in a hurry can raise it. Builds paced at
//                          the same time share each frame: the time counts from the first of them to run in it.
export function finish(steps) {
  let r = steps.next();
  while (!r.done) r = steps.next();
  return r.value;
}

let tick = -1, tickStart = 0;
const frame = () => new Promise(done => requestAnimationFrame(t => {
  if (t !== tick) { tick = t; tickStart = performance.now(); }
  done();
}));

export async function pace(steps, budget = () => 8) {
  let start = performance.now(), r = steps.next();
  while (!r.done) {
    if (r.value && typeof r.value.then === 'function') {
      const value = await r.value;
      await frame(); start = tickStart;
      r = steps.next(value);
      continue;
    }
    if (performance.now() - start > budget()) { await frame(); start = tickStart; }
    const t = performance.now();
    r = steps.next();
    if (globalThis.__slowSteps && performance.now() - t > 12) globalThis.__slowSteps.push([t, performance.now() - t]);   // _tools/seam_test.py --profile
  }
  return r.value;
}

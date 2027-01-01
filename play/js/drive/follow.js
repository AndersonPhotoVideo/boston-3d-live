export function follow(cur, was, tgt, rate, dt) {
  if (!(dt > 0)) return cur;
  const keep = Math.exp(-rate * dt), move = tgt - was, pace = Math.abs(move) < 200 * dt ? move / dt : 0;
  const lag = pace ? pace / 60 / (Math.exp(rate / 60) - 1) : 0, from = pace ? was : tgt;
  return tgt - lag + (cur - from + lag) * keep;
}

// Where the city's night lights plug into the time of day (js/tod.js). Nothing here draws anything.
//   onTod(key, fn)   fn(cur) runs now and on every change of the time of day. `cur.night` is 0 by day, 1 at night,
//                    `cur.dusk` peaks at sunset. A second call with the same key replaces the first, so a district
//                    that is rebuilt does not pile up callbacks.
//   floods           the floodlit landmarks of the district on screen: {x,y,z,r,rgb:[r,g,b],i}. walk.js clears it
//                    when the district changes; the landmark builders push to it.
export const floods = [];
const hooks = new Map();
export const tod = { cur: null };
let scope = null;
export function* scoped(steps, owner) {
  let value;
  for (;;) {
    const outer = scope; scope = owner;
    let r;
    try { r = steps.next(value); } finally { scope = outer; }
    if (r.done) return r.value;
    value = yield r.value;
  }
}
export function owned(fn) {
  const owner = scope;
  return (...args) => {
    const outer = scope; scope = owner;
    try { return fn(...args); } finally { scope = outer; }
  };
}
const owners = new Map();
export function letGo(owner) {
  for (const id of owners.get(owner) || []) hooks.delete(id);
  owners.delete(owner);
}
export function untilGone(list, item, source = item) {
  source.addEventListener('dispose', () => list.delete(item));
}
export function onTod(key, fn) {
  if (key !== 'td-garden-lights') tod.watch?.();
  const id = scope ? scope.id + '/' + key : key;
  if (scope) (owners.get(scope) || owners.set(scope, new Set()).get(scope)).add(id);
  hooks.set(id, fn);
  if (tod.cur) fn(tod.cur);
}
export function emit(cur) {
  tod.cur = cur;
  for (const fn of hooks.values()) fn(cur);
}
export function addFlood(f) {
  tod.watch?.();
  floods.push({ rgb: [1, .8, .55], i: 1, r: 40, ...f });
  tod.refloods?.();
}
export function clearFloods() { floods.length = 0; }
// Runs fn with the list emptied and returns the floods fn added; the list on screen is put back. walk.js builds the
// next district while the current one's floodlights still burn, then hands the new list to setFloods when it swaps.
export function collectFloods(fn) {
  const shown = floods.splice(0);
  try { fn(); return floods.splice(0); }
  finally { floods.push(...shown); tod.refloods?.(); }
}
export function setFloods(list) {
  floods.splice(0, floods.length, ...list);
  tod.refloods?.();
}

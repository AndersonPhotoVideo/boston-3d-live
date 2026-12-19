// Where the city's night lights plug into the time of day (js/tod.js). Nothing here draws anything.
//   onTod(key, fn)   fn(cur) runs now and on every change of the time of day. `cur.night` is 0 by day, 1 at night,
//                    `cur.dusk` peaks at sunset. A second call with the same key replaces the first, so a district
//                    that is rebuilt does not pile up callbacks.
//   floods           the floodlit landmarks of the district on screen: {x,y,z,r,rgb:[r,g,b],i}. walk.js clears it
//                    when the district changes; the landmark builders push to it.
export const floods = [];
const hooks = new Map();
export const tod = { cur: null };
export function onTod(key, fn) {
  hooks.set(key, fn);
  if (tod.cur) fn(tod.cur);
}
export function emit(cur) {
  tod.cur = cur;
  for (const fn of hooks.values()) fn(cur);
}
export function addFlood(f) {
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

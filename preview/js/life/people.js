// Moving people. The contract is at the top of js/life/index.js.
export function* peopleSteps(T, ctx) {
  return { group: new T.Group(), list: [], update() {}, hit() { return null; } };
}

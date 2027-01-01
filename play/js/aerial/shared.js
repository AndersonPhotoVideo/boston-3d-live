export const shares = new WeakMap(), makers = new Map();
export const share = (material, ...name) => { shares.set(material, name); return material; };
export function* find(T, [kind, ...args]) { const made = makers.get(kind)?.(T, ...args); return (made?.next ? yield* made : made) || null; }
export function uncrate(T, { attributes, index, ball }) {
  const g = new T.BufferGeometry();
  for (const [name, array, size, norm] of attributes) g.setAttribute(name, new T.BufferAttribute(array, size, norm));
  if (index) g.setIndex(new T.BufferAttribute(index, 1));
  if (ball) g.boundingSphere = new T.Sphere(new T.Vector3(ball[0], ball[1], ball[2]), ball[3]);
  return g;
}

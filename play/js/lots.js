export function lotLines(THREE, lots) {
  const place = [], index = [];
  const quad = (x, z, u, v, half, a, b) => {
    const n = place.length / 3;
    for (const [i, j] of [[-half, a], [half, a], [half, b], [-half, b]]) place.push(x + u[0] * i + v[0] * j, .021, z + u[1] * i + v[1] * j);
    index.push(n, n + 2, n + 1, n, n + 3, n + 2);
  };
  for (const [x, z, turn] of lots) {
    const h = turn * Math.PI / 180, v = [Math.sin(h), -Math.cos(h)], u = [Math.cos(h), Math.sin(h)];
    for (const s of [-1.325, 1.325]) quad(x + u[0] * s, z + u[1] * s, u, v, .05, -2.5, 2.5);
  }
  const g = new THREE.BufferGeometry(), up = new Int8Array(place.length);
  for (let i = 1; i < up.length; i += 3) up[i] = 127;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(place), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(up, 3, true));
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#b9b8b0', roughness: .9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }));
  m.name = 'Parking bays'; m.receiveShadow = true;
  return m;
}

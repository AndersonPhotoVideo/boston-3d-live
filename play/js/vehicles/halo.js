export const CITY_NIGHT = `
  if (uNight > 0.) {
    vec3 lit = inverseTransformDirection(normal, viewMatrix); float edge = 1. - saturate(dot(normal, normalize(vViewPosition)));
    totalEmissiveRadiance += uNight * (min(gBase, vec3(.5)) * vec3(1., .88, .74) * .07 * (.55 + .45 * lit.y)
      + vec3(.004, .006, .011) * (.5 + .5 * lit.y)
      + mix(vec3(.20, .135, .08), vec3(.075, .115, .22), smoothstep(-.1, .55, lit.y)) * edge * edge * edge * edge * .42);
  }
`;

export function halo(THREE, spots, uNight) {
  const n = spots.length, at = new Float32Array(n * 12), corner = new Float32Array(n * 8), kind = new Float32Array(n * 8), index = [];
  spots.forEach((s, i) => {
    for (let k = 0; k < 4; k++) { at.set([s.x, s.y, s.z], (i * 4 + k) * 3); corner.set([k & 1 ? 1 : -1, k & 2 ? 1 : -1], (i * 4 + k) * 2); kind.set([s.tail ? 1 : 0, s.size], (i * 4 + k) * 2); }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  });
  const g = new THREE.BufferGeometry(), power = { value: new THREE.Vector2() };
  g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('corner', new THREE.BufferAttribute(corner, 2)); g.setAttribute('kind', new THREE.BufferAttribute(kind, 2)); g.setIndex(index);
  g.computeBoundingSphere(); g.boundingSphere.radius += 1;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uNight, uPower: power }, transparent: true, depthWrite: false, premultipliedAlpha: true,
    vertexShader: `
    attribute vec2 corner, kind; uniform float uNight; uniform vec2 uPower; varying vec2 q; varying float amount; varying float red;
    void main() {
      vec3 at = (modelMatrix * vec4(position, 1.)).xyz, f = normalize(mat3(modelMatrix) * vec3(0., 0., kind.x > .5 ? -1. : 1.)), gap = cameraPosition - at, eye = normalize(gap);
      float see = dot(eye, f), power = kind.x > .5 ? uPower.y : uPower.x; q = corner; red = kind.x; amount = smoothstep(.02, .85, see) * power * uNight;
      vec3 right = normalize(cross(vec3(0., 1., 0.), eye)), up = cross(eye, right);
      at += eye * min(.35, length(gap) * .3) + (right * corner.x + up * corner.y) * kind.y * (1. + min(1.6, length(gap) * .012));
      gl_Position = amount < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(at, 1.);
    }`,
    fragmentShader: `
    varying vec2 q; varying float amount; varying float red;
    void main() {
      float r = length(q); if (r > 1.) discard; float g = red > .5 ? pow(1. - r, 3.) + .9 * exp(-r * r * 60.) : .36 * pow(1. - r, 3.) + .75 * exp(-r * r * 42.);
      gl_FragColor = vec4((red > .5 ? vec3(1., .06, .03) : vec3(1., .90, .74) * .72) * g * amount, 0.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  mesh.name = 'lamp glow'; mesh.renderOrder = 4; mesh.castShadow = false;
  mesh.userData.read = (head, tail) => power.value.set(Math.min(1, Math.max(0, head - 0.4) / 4.4), tail < 0.6 ? 0 : 0.34 + 0.62 * Math.min(1, Math.max(0, tail - 4.9) / 8));
  return mesh;
}

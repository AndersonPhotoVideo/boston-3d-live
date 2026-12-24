export function boosting() { return !!globalThis.boston?.game?.mods?.motors?.boosting; }

export function plumes(THREE, bells, lite) {
  const seg = lite ? 10 : 18, along = lite ? 10 : 18, P = [], A = [], I = [];
  bells.forEach(([x, y, z, r, reach], b) => {
    for (const shell of [1, 0.5]) {
      const at = P.length / 3;
      for (let j = 0; j <= along; j++) for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; P.push(x, y, z); A.push(Math.cos(a), Math.sin(a), j / along, r * shell, reach * (shell === 1 ? 1 : 0.72), shell, b); }
      for (let j = 0; j < along; j++) for (let i = 0; i < seg; i++) { const k = at + j * (seg + 1) + i; I.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); }
    }
  });
  const g = new THREE.BufferGeometry(), a = new Float32Array(A), n = a.length / 7, q = new Float32Array(n * 4), k = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { q.set(a.subarray(i * 7, i * 7 + 4), i * 4); k.set(a.subarray(i * 7 + 4, i * 7 + 7), i * 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('ring', new THREE.BufferAttribute(q, 4)); g.setAttribute('kind', new THREE.BufferAttribute(k, 3)); g.setIndex(I);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, -4), 6);
  const u = { uTime: { value: 0 }, uFire: { value: 0 }, uIdle: { value: 0 }, uNight: { value: 0 } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `
    attribute vec4 ring; attribute vec3 kind; uniform float uTime, uFire, uIdle; varying float vT, vShell, vFace, vA; varying float vB;
    void main() {
      float t = ring.z, power = max(uFire, uIdle * .16), flick = 1. + .07 * sin(uTime * 71. + kind.z * 2.1) + .05 * sin(uTime * 113. + kind.z);
      float len = kind.x * power * flick, body = mix(1., .30, pow(t, .8)) * (1. + .13 * uFire * cos(t * 6.2831 * 4.5)) * (.86 + .14 * power);
      vec3 p = position + vec3(ring.xy * ring.w * body, -t * len); p.xy += uFire * t * t * .05 * vec2(sin(uTime * 37. + t * 9. + kind.z), cos(uTime * 43. + t * 8. + kind.z));
      vec4 mv = modelViewMatrix * vec4(p, 1.); vec3 n = normalize(normalMatrix * vec3(ring.xy, .12)); vFace = abs(dot(n, normalize(-mv.xyz))); vT = t; vShell = kind.y; vA = power; vB = kind.z;
      gl_Position = power < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv;
    }`,
    fragmentShader: `
    uniform float uTime, uFire, uNight; varying float vT, vShell, vFace, vA, vB;
    void main() {
      float core = step(vShell, .75), wave = .5 + .5 * cos(vT * 6.2831 * 4.5 - .6), diamond = pow(wave, 5.) * uFire * (1. - vT), fade = pow(1. - vT, 1.35) * smoothstep(0., .03, vT + .02);
      float soft = mix(pow(vFace, 1.5), pow(vFace, .8), core), run = .86 + .14 * sin(vT * 40. - uTime * 90. + vB);
      vec3 c = mix(vec3(.16, .42, 2.1), vec3(.42, .22, 1.5), smoothstep(.25, .95, vT)); c = mix(c, vec3(1.5, 1.9, 2.6), core * (1. - vT * .8)); c += vec3(1.4, 1.25, 1.5) * diamond * (.4 + core);
      float a = fade * soft * run * min(1., vA * 1.6) * mix(.62, 1., core); if (a < .004) discard;
      gl_FragColor = vec4(c * a, a * mix(.34, .04, uNight));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  mesh.name = 'afterburner'; mesh.renderOrder = 5; mesh.castShadow = false; mesh.userData.power = u; return mesh;
}

export function haze(THREE, w, l) {
  const u = { uPower: { value: 0 }, uNight: { value: 0 }, uTime: { value: 0 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 q; void main() { q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
    varying vec2 q; uniform float uPower, uNight, uTime;
    void main() {
      vec2 e = max(abs(q) - vec2(.42, .55), 0.) / vec2(.58, .45); float k = pow(max(0., 1. - length(e)), 2.4), rib = .82 + .18 * sin(q.y * 26. + uTime * 22.);
      gl_FragColor = vec4(vec3(.10, .42, 1.25) * k * rib * uPower * (.42 + .75 * uNight), 0.); if (gl_FragColor.b < .003) discard;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  mesh.name = 'hover glow'; mesh.renderOrder = 2; mesh.castShadow = false; mesh.visible = false; mesh.userData.power = u; return mesh;
}

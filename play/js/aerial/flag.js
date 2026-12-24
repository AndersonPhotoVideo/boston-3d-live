import { onTod } from '../night.js';

const faces = new Map();
function starsAndStripes(T, px) {
  if (faces.has(px)) return faces.get(px);
  const cv = document.createElement('canvas'), W = px, H = Math.round(px * 1.6), c = cv.getContext('2d');
  cv.width = W; cv.height = H;
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#b22234'; c.fillRect(i * W / 13, 0, W / 13 + 1, H); }
  const w = W * 7 / 13, h = H * .4;
  c.fillStyle = '#2f3569'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffffff';
  for (let row = 1; row < 10; row++) for (let col = 1; col < 12; col++) {
    if ((row + col) % 2) continue;
    const x = w * row / 10, y = h * col / 12, r = w * .042;
    c.beginPath();
    for (let j = 0; j < 10; j++) { const a = Math.PI + j * Math.PI / 5, q = j % 2 ? r * .39 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.fill();
  }
  const t = new T.CanvasTexture(cv);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  faces.set(px, t);
  return t;
}

const clocks = [];
export function hangingFlag(k, x, top, z, w, h, facing, { sway = 1 } = {}) {
  const T = k.T, fine = k.lod === 0 && !k.mobile, map = starsAndStripes(T, k.lod || k.mobile ? 256 : 768), time = { value: 0 };
  const geo = new T.PlaneGeometry(w, h, fine ? 40 : k.lod < 2 ? 18 : 6, fine ? 64 : k.lod < 2 ? 28 : 8).translate(0, -h / 2, 0);
  const mat = new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: .78, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .1 });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uWave = time;
    sh.vertexShader = `uniform float uWave;
      vec3 cloth(vec3 p) {
        float d = clamp(-p.y / ${h.toFixed(2)}, 0., 1.), x = p.x / ${w.toFixed(2)}, t = uWave, a = d * d * (1.6 - .6 * d);
        float gust = .72 + .28 * sin(t * .37) * sin(t * .23 + 1.3);
        float swing = ${(sway * 1.35).toFixed(2)} * a * (.55 + .45 * sin(t * .8)) * gust;
        float roll = .42 * d * sin(d * 7.2 - t * 2.35 + x * 2.6) + .2 * d * sin(d * 13. - t * 3.7 - x * 5.2 + 1.);
        float fold = .13 * (.35 + .65 * d) * sin(x * 21. + d * 2.2 + sin(t * .9) * .6) + .05 * sin(x * 39. - d * 3.);
        float side = .55 * a * sin(t * .61 + .7) * gust + .12 * d * sin(d * 6. - t * 2.);
        return vec3(p.x * (1. - .05 * d) + side, p.y + .16 * a * abs(swing) + .12 * d * sin(x * 5. - t * 1.7), p.z + swing + roll * gust + fold);
      }
    ` + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `vec3 c0 = cloth(position), cx = cloth(position + vec3(.06, 0., 0.)) - c0, cy = cloth(position + vec3(0., .06, 0.)) - c0;
        vec3 objectNormal = normalize(cross(cx, cy));`)
      .replace('#include <begin_vertex>', 'vec3 transformed = c0;');
  };
  mat.customProgramCacheKey = () => 'cloth' + [w, h, sway].join();
  const m = new T.Mesh(geo, mat);
  m.position.set(x, top + .15, z); m.rotation.y = Math.atan2(facing[0], facing[1]);
  m.frustumCulled = false; m.name = 'flag';
  m.onBeforeRender = () => { time.value = performance.now() / 1000 % 3600; };
  k.extras.push(m);
  clocks.push(mat);
  onTod('hanging-flags', cur => { for (const q of clocks) q.emissiveIntensity = .1 + .22 * cur.night; });
  return m;
}

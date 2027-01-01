import { xyz } from './theatres-parts.js';
import { spare } from './kit.js';

const LIFT = .15;

export function signAtlas(k, size, cells, { glow = .5, wide = size } = {}) {
  const pos = [], uv = [], idx = [], used = new Set();
  const quad = (name, P, flip = false) => {
    if (k.lod > 1) return;
    const [x, y, w, h] = cells[name], n = pos.length / 3, u0 = (x + .5) / wide, u1 = (x + w - .5) / wide, v0 = 1 - (y + h - .5) / size, v1 = 1 - (y + .5) / size;
    used.add(typeof cells[name][4] === 'string' ? cells[name][4] : name);
    for (const p of P) pos.push(p[0], p[1] + LIFT, p[2]);
    uv.push(...(flip ? [u1, v0, u0, v0, u0, v1, u1, v1] : [u0, v0, u1, v0, u1, v1, u0, v1]));
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  return {
    front: (name, f, s0, s1, y0, y1, d) => quad(name, [xyz(f, s0, d, y0), xyz(f, s1, d, y0), xyz(f, s1, d, y1), xyz(f, s0, d, y1)]),
    side: (name, f, s, dir, d0, d1, y0, y1, flip = false) => {
      const [a, b] = dir > 0 ? [d1, d0] : [d0, d1];
      quad(name, [xyz(f, s, a, y0), xyz(f, s, b, y0), xyz(f, s, b, y1), xyz(f, s, a, y1)], flip);
    },
    done() {
      if (!pos.length) return;
      const T = k.T, half = k.lod ? .5 : 1, cv = document.createElement('canvas');
      cv.width = wide * half; cv.height = size * half;
      const c = cv.getContext('2d');
      c.scale(half, half);
      for (const name of used) {
        const [x, y, w, h, draw] = cells[name];
        k.paint(() => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(c, w, h); c.restore(); });
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const t = new T.CanvasTexture(cv);
      t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; spare(t, k.mobile);
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glow, roughness: .6 }));
      m.name = 'sign-atlas'; k.extras.push(m);
    },
  };
}

export const label = (c, w, h, text, { fg = '#fff', bg = null, font = '700 {}px Arial, sans-serif', size = .7, fill = .9 } = {}) => {
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
  const rows = [].concat(text), z = h * size / rows.length;
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  rows.forEach((t, i) => {
    c.font = font.replace('{}', z);
    const m = c.measureText(t).width;
    if (m > w * fill) c.font = font.replace('{}', z * w * fill / m);
    c.fillText(t, w / 2, h * (i + .53) / rows.length);
  });
};

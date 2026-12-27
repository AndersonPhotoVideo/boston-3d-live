import { shopfront } from './shopfront.js';

const W = 4.6, H = 3.3, D = 1.15, OPEN = 2.5, TALL = 2.6;

export function createEntrances(T) {
  const steel = new T.MeshStandardMaterial({ color: 0x23282b, roughness: .5, metalness: .35 }), stone = new T.MeshStandardMaterial({ color: 0xbdb5a6, roughness: .85 });
  const pane = new T.MeshStandardMaterial({ color: 0x9fb9c4, roughness: .08, metalness: .1, transparent: true, opacity: .28, depthWrite: false }), glow = new T.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false });
  const cube = new T.BoxGeometry(1, 1, 1), sheet = new T.PlaneGeometry(1, 1);
  const box = (g, m, x, y, z, w, h, d, ry = 0) => { const o = new T.Mesh(cube, m); o.position.set(x, y, z); o.scale.set(w, h, d); o.rotation.y = ry; o.castShadow = m !== pane; o.receiveShadow = true; g.add(o); return o; };
  const flat = (g, map, x, y, z, w, h) => { const o = new T.Mesh(sheet, new T.MeshBasicMaterial({ map, toneMapped: false })); o.position.set(x, y, z); o.scale.set(w, h, 1); g.add(o); return o; };
  function sign(text) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 96;
    const q = c.getContext('2d'); q.fillStyle = '#1d2225'; q.fillRect(0, 0, 1024, 96); q.fillStyle = '#fff4dc'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '600 56px Arial, sans-serif'; q.fillText(text.toUpperCase().split('').join('\u200a'), 512, 51, 980);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function build(place, id, d) {
    const g = new T.Group(), side = (W - OPEN) / 2;
    g.name = 'Entrance'; g.rotation.y = Math.PI - d.yaw * Math.PI / 180;
    for (const s of [-1, 1]) {
      box(g, stone, s * (W / 2 - .15), H / 2, -D / 2, .3, H, D);
      box(g, steel, s * OPEN / 2, TALL / 2, -.05, .09, TALL, .1);
      box(g, pane, s * (OPEN / 2 + side / 2 - .13), TALL / 2, -.05, side - .3, TALL, .02);
      const leaf = new T.Group(); leaf.position.set(s * (OPEN / 2 - .06), 0, -.1); leaf.rotation.y = s * 1.32; g.add(leaf);
      const m = -s * .56;
      box(leaf, pane, m, 1.28, 0, 1.04, 2.36, .02); box(leaf, steel, m, .06, 0, 1.12, .12, .05); box(leaf, steel, m, 2.5, 0, 1.12, .09, .05);
      box(leaf, steel, m - .53, 1.28, 0, .07, 2.5, .05); box(leaf, steel, m + .53, 1.28, 0, .07, 2.5, .05); box(leaf, stone, m - s * .4, 1.1, .07, .035, .7, .035);
    }
    box(g, steel, 0, TALL + .05, -.05, W - .6, .1, .12);
    box(g, stone, 0, (TALL + H) / 2 + .05, -D / 2, W, H - TALL - .1, D);
    box(g, steel, 0, H + .06, .35, W + .5, .12, D + 1.3);
    box(g, glow, 0, H - .01, .62, W - .4, .02, .06);
    box(g, steel, 0, .015, -.2, OPEN, .03, 1.7);
    flat(g, sign(d.sign || place.label), 0, (TALL + H) / 2 + .07, .006, W - .5, (W - .5) * 96 / 1024);
    flat(g, photo(place, id), 0, TALL / 2, -D + .02, W - .6, TALL);
    return g;
  }
  function photo(place, id) {
    const map = new T.TextureLoader().load(new URL('../../data/inside/' + place.id + '-' + id + '.jpg', import.meta.url).href);
    map.colorSpace = T.SRGBColorSpace; return map;
  }
  function peek(place, id, d) {
    const g = new T.Group(), { w, h, back, up = 0 } = d.peek, map = photo(place, id), shape = w / h / 1.538;
    g.name = 'Entrance'; g.rotation.y = Math.PI - d.yaw * Math.PI / 180;
    if (shape < 1) { map.repeat.x = shape; map.offset.x = (1 - shape) / 2; } else { map.repeat.y = 1 / shape; map.offset.y = (1 - 1 / shape) / 2; }
    flat(g, map, 0, up + h / 2, -back, w, h);
    for (const s of [-1, 1]) box(g, steel, s * w / 2, up + h / 2, -back, .07, h, .1);
    box(g, steel, 0, up + h, -back, w + .07, .08, .1);
    return g;
  }
  const shop = (place, id, d) => shopfront(T, d, photo({ id: place.from || place.id }, id));
  function free(g) { g.traverse(o => { if (o.material?.map) o.material.map.dispose(); if (o.material?.map || o.userData.own) o.material.dispose(); if (o.userData.own) o.geometry.dispose(); }); }
  return { build, peek, shop, free, half: OPEN / 2 };
}

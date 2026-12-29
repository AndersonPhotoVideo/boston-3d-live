import { BIRDS } from './hustle-spots.js';

const { min, max, sin, cos, PI, round, random, floor } = Math, HATS = ['none', 'cap', 'scarf', 'shades', 'cone', 'beanie'];
const LINES = ['That one had a parking permit.', 'It was listening to your calls.', 'Nana says put it in the trunk.', 'It smelled like the harbor. On purpose.', 'Plastic. Judgmental. Yours.', 'It was charging rent.', 'A tourist was asking it for directions.', 'It has seen things. Mostly pigeons.'];
export const WHERE = { backbay: 'Back Bay', civic: 'Downtown', zakim: 'West End', beacon: 'Beacon Hill', common: 'The Common', southend: 'South End', dorchester: 'Dorchester', seaport: 'Seaport', chinatown: 'Chinatown', kendall: 'Kendall', fenway: 'Fenway', eastcambridge: 'East Cambridge', charlestown: 'Charlestown', northend: 'North End', northeastern: 'Huntington', cambridgeport: 'Cambridgeport' };
const TYPE = { park: 'On the grass', shore: 'By the water', alley: 'Down an alley', kerb: 'On the sidewalk' };

export function createBirds(G, { count, record, prizes }) {
  const { T } = G, save = G.keep('birds', { found: {}, hints: {} }), ui = () => G.mods.ui, list = BIRDS.map(([k, x, z, yaw, type, street, cross], i) => ({ i, k, x, z, yaw, type, street, cross, hat: HATS[i % HATS.length] }));
  const pool = []; let shape = null, look = 0, near = [], squawk = 0, t = 0;
  function build() {
    if (shape) return shape; const parts = [], pink = [0xff5fa2, 0xff7fb6, 0xf23f8c], c = new T.Color(), m = new T.Matrix4();
    const put = (g, colour, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(sx, sy, sz)); g.applyMatrix4(m); c.set(colour); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); parts.push({ p: g.attributes.position.array, n: g.attributes.normal.array, c: a }); };
    put(new T.SphereGeometry(.3, 14, 10), pink[0], 0, .98, .02, .78, .82, 1.35); put(new T.ConeGeometry(.17, .42, 8), pink[2], 0, 1.05, .47, .8, 1, .7, 1.25); put(new T.SphereGeometry(.24, 10, 8), pink[1], .2, 1, .08, .3, .62, 1.2); put(new T.SphereGeometry(.24, 10, 8), pink[1], -.2, 1, .08, .3, .62, 1.2);
    const neck = new T.CatmullRomCurve3([[0, 1.02, -.26], [0, 1.2, -.46], [0, 1.45, -.4], [0, 1.66, -.27], [0, 1.8, -.36]].map(v => new T.Vector3(...v))); put(new T.TubeGeometry(neck, 16, .062, 7), pink[0]); put(new T.SphereGeometry(.115, 10, 8), pink[0], 0, 1.8, -.4, .9, .9, 1.2);
    put(new T.ConeGeometry(.055, .2, 7), 0xffe9c8, 0, 1.77, -.58, 1, 1, 1, -1.9); put(new T.ConeGeometry(.045, .12, 7), 0x17120f, 0, 1.7, -.66, 1, 1, 1, -2.6); for (const s of [-1, 1]) { put(new T.SphereGeometry(.022, 6, 5), 0x17120f, s * .095, 1.83, -.45); put(new T.CylinderGeometry(.016, .016, .8, 5), 0x8a8f94, s * .09, .38, .02); }
    const all = new T.BufferGeometry(), join = k => { const o = new Float32Array(parts.reduce((s, p) => s + p[k].length, 0)); let i = 0; for (const p of parts) { o.set(p[k], i); i += p[k].length; } return o; }; all.setAttribute('position', new T.BufferAttribute(join('p'), 3)); all.setAttribute('normal', new T.BufferAttribute(join('n'), 3)); all.setAttribute('color', new T.BufferAttribute(join('c'), 3));
    return shape = { all, mat: new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, emissive: 0xff2f86, emissiveIntensity: .22 }), hats: {
      cap: [new T.SphereGeometry(.13, 10, 6, 0, PI * 2, 0, PI / 2), 0x16325c, 0, 1.86, -.39], scarf: [new T.TorusGeometry(.085, .04, 6, 12).rotateX(PI / 2.3), 0x1f7a3d, 0, 1.52, -.37], shades: [new T.BoxGeometry(.24, .055, .06), 0x0b0c0f, 0, 1.84, -.47], cone: [new T.ConeGeometry(.12, .32, 10), 0xff7a1f, 0, 2.02, -.38], beanie: [new T.SphereGeometry(.135, 10, 7, 0, PI * 2, 0, PI / 1.8), 0xb3262b, 0, 1.85, -.38],
    } };
  }
  function body() { const s = build(), g = new T.Group(), b = new T.Group(), bird = new T.Mesh(s.all, s.mat), hats = {}; bird.castShadow = true; b.add(bird); g.add(b); for (const k in s.hats) { const [geo, colour, x, y, z] = s.hats[k], h = new T.Mesh(geo, new T.MeshStandardMaterial({ color: colour, roughness: .7 })); h.position.set(x, y, z); h.visible = false; hats[k] = h; b.add(h); } g.name = 'Flamingo'; return { g, b, hats, bird: null, pin: null }; }
  const total = () => Object.keys(save.found).length, inside = k => list.filter(b => b.k === k), got = k => inside(k).filter(b => save.found[b.i]).length;
  function find(b) {
    if (save.found[b.i]) return; save.found[b.i] = 1; ui()?.map?.mark?.('bird:' + b.i, null); G.dirty(); const n = total(), pay = 40 + (n % 10 === 0 ? 200 : 0); G.pay(pay, 'Pink flamingo'); count('bird', 1); const S = G.mods.sound; S?.play?.('quack', { vol: .9 }); S?.play?.('coin', { vol: .6 }); ui()?.flash?.('rgba(255,95,162,.3)'); ui()?.buzz?.([20, 40, 20]);
    ui()?.toast?.(`Flamingo ${n} of ${list.length}. ${LINES[(b.i * 5 + n) % LINES.length]}`, { icon: 'flamingo', tone: 'good', ms: 3800 }); G.emit('flamingo', { id: b.i, k: b.k, found: n, of: list.length }); if (got(b.k) === inside(b.k).length) { G.pay(150, WHERE[b.k] + ' flamingos'); ui()?.toast?.(`${WHERE[b.k]} is flamingo-free. $150`, { icon: 'trophy', tone: 'good' }); } if (n === list.length) { G.pay(5000, 'Every last flamingo'); ui()?.banner?.('Bird law', 'All sixty. Nana cried. She\'d deny it.', { medal: 'gold', stats: [['Pay', '$5,000']] }); } prizes.check(); look = 0;
  }
  function hint(b) { const a = random() * PI * 2, r = 12 + random() * 14; save.hints[b.i] = 1; G.dirty(); ui()?.map?.mark?.('bird:' + b.i, { spot: { k: b.k, x: b.x + cos(a) * r, z: b.z + sin(a) * r }, icon: 'flamingo', colour: '#ff5fa2', label: 'Flamingo, about here', sub: text(b) }); }
  const text = b => `${TYPE[b.type]}, ${b.street}${b.cross ? ' by ' + b.cross : ''}`;
  function buy(k) { const b = inside(k).filter(o => !save.found[o.i] && !save.hints[o.i]).sort((p, q) => G.dist(p) - G.dist(q))[0]; if (!b) { ui()?.toast?.('You know everything I know, kid.', { icon: 'flamingo' }); return null; } if (!G.spend(25, 'Bird informant')) { ui()?.toast?.('Informant wants $25. He is a pigeon.', { icon: 'cash', tone: 'bad' }); return null; } hint(b); ui()?.map?.route?.(b); ui()?.toast?.(text(b), { icon: 'flamingo', ms: 5000 }); return b; }
  function app(root) {
    const U = ui(); U.phone.row(root, { title: `${total()} of ${list.length} recovered`, sub: 'Stolen off Nana\'s lawn. A pigeon sells hints.', side: '$' + total() * 40 });
    const near = [...new Set(list.map(b => b.k))].sort((p, q) => (p === G.district ? -1 : q === G.district ? 1 : 0)); for (const k of near) { const n = got(k), of = inside(k).length; U.phone.row(root, { title: WHERE[k], sub: n === of ? 'All of them. Creepy.' : inside(k).filter(b => save.hints[b.i] && !save.found[b.i]).map(text)[0] || '', side: `${n}/${of}`, ...(n < of ? { word: 'Hint $25', act: () => { U.phone.close(); buy(k); } } : {}) }); }
  }
  function update(dt) {
    t += dt; if (G.time > look) {
      look = G.time + .4; near = list.filter(b => !save.found[b.i] && G.dist(b) < 170).sort((a, b) => G.dist(a) - G.dist(b)).slice(0, 5); for (const p of pool) if (p.bird && !near.includes(p.bird)) { p.pin.free(); p.pin = p.bird = null; }
      for (const b of near) if (!pool.some(p => p.bird === b)) { let p = pool.find(q => !q.bird); if (!p) { p = body(); pool.push(p); } p.bird = b; for (const k in p.hats) p.hats[k].visible = k === b.hat; p.pin = G.pin(p.g, { k: b.k, x: b.x, z: b.z }, { yaw: b.yaw }); }
    }
    for (const p of pool) if (p.bird) { p.b.rotation.z = sin(t * 2.1 + p.bird.i) * .05; const d = G.dist(p.bird); if (d < (G.me.car ? 4.2 : 2.4) && !G.me.inside && G.me.free) { find(p.bird); return; } if (d < 38 && G.time > squawk) { squawk = G.time + 5 + random() * 4; G.mods.sound?.play?.('quack', { at: p.bird, vol: .35, rate: .8 }); } }
  }
  G.on('play', () => { for (const b of list) if (save.hints[b.i] && !save.found[b.i]) hint(b); });
  return { list, find, buy, app, update, total, text, got, save, get out() { return pool.filter(p => p.bird).length; } };
}

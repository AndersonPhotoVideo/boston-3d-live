// Small things OpenStreetMap leaves half described: docks, the boats on them, and open canopies.
// Every position comes from data/tidy.json (_tools/tidy.py): docks and canopies from the map, boats
// from the 2025 aerial photo. One set serves the whole city, so an overlap never doubles a boat.
import { Kit, createMaterials, tidy } from './kit.js';
import { MAPS, convert, within } from './maps.js';
import { fixes } from './stitch.js';
import { constitution } from './constitution.js';
import { cassinYoung } from './cassin-young.js';
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';

const TILE = 800, WATER = -.6, DECK = .12, FAR = [2600, 2000];   // how far docks and boats are drawn, metres
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// A hull one metre long and one wide: pointed bow at +x, flared sides, flat stern.
function hull(T, rings) {   // [height, width, bow, stern] from the waterline up
  const plan = [[-.5, .42], [-.1, .5], [.18, .43], [.36, .24], [.5, 0], [.36, -.24], [.18, -.43], [-.1, -.5], [-.5, -.42]];
  const at = rings.map(([y, w, bow]) => plan.map(([x, z]) => [x > .2 ? x * bow : x, y, z * w]));
  const p = [], tri = (a, b, c) => p.push(...a, ...b, ...c), n = plan.length;
  for (let r = 0; r + 1 < at.length; r++) for (let i = 0; i < n; i++) {
    const a = at[r][i], b = at[r][(i + 1) % n], c = at[r + 1][(i + 1) % n], d = at[r + 1][i];
    tri(a, c, b); tri(a, d, c);
  }
  const top = at[at.length - 1];
  for (let i = 1; i + 1 < n; i++) tri(top[0], top[i + 1], top[i]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}
function parts(T, list) {
  return mergeGeometries(list.map(([g, colour]) => {
    if (g.index) { const u = g.toNonIndexed(); g.dispose(); g = u; }
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    const c = new T.Color(colour), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    return g;
  }));
}
// Shapes are one unit long. Width and height scale with the boat, so masts stay in proportion.
function shapes(T) {
  const box = (x, y, z, w, h, d) => new T.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
  const stick = (x, y, h, r) => new T.CylinderGeometry(r * .6, r, h, 5).translate(x, y + h / 2, 0);
  const white = '#e9ebe8', glass = '#27323a', deck = '#cfc8b8', blue = '#24405f';
  const body = (low, wide = .9) => [[hull(T, [[-.02, wide * .72, .86], [.02, wide * .86, .94]]), low], [hull(T, [[.02, wide * .86, .94], [.105, wide, 1]]), white]];
  return {
    skiff: parts(T, [...body('#8c2f2a'), [box(-.02, .1, 0, .16, .09, .4), white], [box(.05, .13, 0, .015, .08, .38), glass], [box(-.5, .02, 0, .06, .14, .2), '#2b2d30']]),
    motor: parts(T, [...body('#27313b'), [box(-.04, .1, 0, .5, .075, .66), white], [box(.02, .118, 0, .42, .035, .68), glass], [box(-.1, .17, 0, .3, .015, .6), white], [box(-.06, .185, 0, .015, .06, .5), glass], [box(-.1, .255, 0, .22, .01, .52), white], [box(-.42, .1, 0, .13, .006, .72), deck]]),
    sail: parts(T, [...body('#7a2c2a', .84), [box(.04, .1, 0, .34, .035, .42), white], [box(.05, .108, 0, .26, .014, .44), glass], [stick(.1, .1, 1.18, .009), '#c9ccca'], [box(-.12, .21, 0, .42, .035, .07), blue], [box(-.34, .1, 0, .2, .006, .5), deck]]),
    ferry: parts(T, [...body('#1f3b57'), [box(-.06, .1, 0, .72, .07, .84), white], [box(-.06, .118, 0, .7, .032, .86), glass], [box(-.12, .17, 0, .52, .055, .7), white], [box(-.12, .182, 0, .5, .028, .72), glass], [box(.1, .225, 0, .1, .05, .44), white], [box(.12, .238, 0, .09, .024, .46), glass]]),
  };
}
// The two museum ships in the Navy Yard, until each gets a model of its own.
// USS Constitution (the short one) now has one: js/aerial/constitution.js. USS Cassin Young stays here.
function ship(k, [x, z, a, L]) {
  if (L < 90 ? constitution.length : cassinYoung.length) return;
  const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], at = (s, t) => [x + u[0] * s * L + v[0] * t, z + u[1] * s * L + v[1] * t];
  const old = L < 90, W = old ? 13 : 12, plan = w => [[-.5, -.3], [-.3, -.5], [.22, -.5], [.4, -.28], [.5, 0], [.4, .28], [.22, .5], [-.3, .5], [-.5, .3]].map(([s, t]) => at(s, t * w));
  const low = WATER - .15, side = old ? '#1d1d1c' : '#7f888c';
  k.prism(plan(W * .9), low, low + (old ? 3.4 : 3), side, false);
  k.prism(plan(W), low + (old ? 3.4 : 3), low + (old ? 4.6 : 4.2), old ? '#e4e0d4' : side, false);
  k.prism(plan(W), low + (old ? 4.6 : 4.2), low + (old ? 6.8 : 5), side, old ? '#8b7a5e' : '#4f565a');
  const top = low + (old ? 6.8 : 5), mast = (s, h, r) => k.prism([[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, q]) => [at(s, 0)[0] + p, at(s, 0)[1] + q]), top, top + h, old ? '#2c2823' : '#6c7478', '#2c2823');
  if (old) for (const [s, h] of [[-.3, 43], [0, 55], [.27, 48]]) {
    mast(s, h, .42);
    for (const [f, w] of [[.38, 25], [.62, 18], [.82, 12]]) k.prism([at(s - .002, -w / 2), at(s + .002, -w / 2), at(s + .002, w / 2), at(s - .002, w / 2)], top + h * f, top + h * f + .3, '#2c2823', '#2c2823');
  } else {
    const block = (s0, s1, w, y, h) => k.prism([at(s0, -w / 2), at(s1, -w / 2), at(s1, w / 2), at(s0, w / 2)], top + y, top + y + h, '#878f93', '#5d6468');
    block(-.2, .24, 7, 0, 2.8); block(.1, .22, 6, 2.8, 5); block(-.08, -.03, 3.4, 2.8, 5); block(.02, .07, 3.4, 2.8, 5);
    for (const s of [-.4, -.28, .28, .36]) block(s - .02, s + .02, 4, s > .3 || s < -.35 ? 0 : 2.4, 2.6);
    mast(.1, 24, .4);
  }
}

export async function createSmall(T, scene, { mobile, wire, materials = createMaterials(T, mobile) }) {
  const { docks, canopies, boats } = (await fixes()).small;
  const root = new T.Group(), tiles = new Map();
  root.name = 'Docks and boats';
  // On the rise of Beacon Hill the ground moves with the district, so nothing is placed there.
  const hilly = (x, z) => Math.hypot((x + 730) / 330, (z - 190) / 280) < 1;
  const tile = (x, z) => { const id = Math.floor(x / TILE) + ',' + Math.floor(z / TILE); return tiles.get(id) || tiles.set(id, { docks: [], canopies: [], boats: [], ships: [] }).get(id); };
  const open = f => { const r = []; for (let i = 0; i < f.length - 2; i += 2) r.push([f[i], f[i + 1]]); return tidy(r); };
  for (const [floating, f] of docks) tile(f[0], f[1]).docks.push([floating, open(f)]);
  // The map holds the Chinatown Gate as a grey 9.1 m slab (the one canopy at -242.6, 958.9); js/aerial/chinatown.js builds the real gate there.
  // Likewise the two awnings of the Lenox Hotel, which js/aerial/lenox.js builds.
  const built = [[-242.6, 958.9], [-1858.6, 1176.9], [-1878.3, 1157.1], [104.2, -44.1], [107.7, -28.2], [-2225.7, 1287], [367, -20.9], [-509.8, 501.7]];
  for (const [h, f] of canopies) if (!hilly(f[0], f[1]) && !built.some(p => Math.abs(f[0] - p[0]) < 1 && Math.abs(f[1] - p[1]) < 1)) tile(f[0], f[1]).canopies.push([h, open(f)]);
  boats.forEach((b, i) => tile(b[0], b[1])[b[3] > 45 ? 'ships' : 'boats'].push([...b, i]));
  const made = shapes(T), hulls = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, side: T.DoubleSide });
  const m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), list = [];
  for (const [id, t] of tiles) {
    const group = new T.Group(), k = new Kit(T, 1, mobile), along = [];
    for (const [floating, r] of t.docks) {
      if (floating === 2) { k.prism(r, WATER - .2, DECK + .06, '#77736c', '#8d8880'); continue; }      // stone quay
      k.prism(r, floating ? WATER : DECK - .45, DECK, floating ? '#7d7a73' : '#5a4a3c', floating ? '#a39d90' : '#8a7c69');
      if (!floating) for (let i = 0; i < r.length; i++) {       // piles
        const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 5);
        for (let j = 0; j < n; j++) along.push([a[0] + (b[0] - a[0]) * (j + .5) / n, a[1] + (b[1] - a[1]) * (j + .5) / n]);
      }
    }
    for (const [x, z] of along) k.prism([[x - .16, z - .16], [x + .16, z - .16], [x + .16, z + .16], [x - .16, z + .16]], WATER - .1, DECK - .4, '#3d332a', false);
    for (const [h, r] of t.canopies) {
      k.prism(r, h - .35, h, '#d5d6d3', '#8f918f'); k.cap(r, h - .35, '#b9bab6', 0, true);
      const c = r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);
      for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 9));
        if (L > 2.5) for (let j = 0; j < n; j++) {
          const f = (j + .5) / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, d = Math.hypot(c[0] - x, c[1] - z) || 1, e = Math.min(.5, d * .4);
          const px = x + (c[0] - x) * e / d, pz = z + (c[1] - z) * e / d;
          k.prism([[px - .1, pz - .1], [px + .1, pz - .1], [px + .1, pz + .1], [px - .1, pz + .1]], 0, h - .35, '#8c8f8e', false);
        }
      }
    }
    for (const b of t.ships) ship(k, b);
    k.build(materials, group);
    const fleet = new T.Group(), kinds = { skiff: [], motor: [], sail: [], ferry: [] };
    for (const b of t.boats) kinds[b.length > 5 ? 'sail' : b[3] < 8 ? 'skiff' : b[3] > 28 ? 'ferry' : b[3] < 16 && hash(b.at(-1)) < .5 ? 'sail' : 'motor'].push(b);
    for (const [kind, all] of Object.entries(kinds)) if (all.length) {
      const mesh = new T.InstancedMesh(made[kind], hulls, all.length);
      all.forEach((b, n) => {
        const [x, z, a, L] = b, i = b.at(-1);
        const turn = -a + (hash(i + .5) < .5 ? Math.PI : 0), wide = L * (L > 28 ? .23 : L > 16 ? .27 : .32);
        mesh.setMatrixAt(n, m.compose(new T.Vector3(x, WATER, z), q.setFromAxisAngle(up, turn), new T.Vector3(L, L * (L > 28 ? .8 : 1), wide)));
      });
      mesh.computeBoundingSphere();
      mesh.castShadow = !mobile; mesh.receiveShadow = true;
      fleet.add(mesh);
    }
    group.add(fleet);
    const [a, b] = id.split(',').map(n => (+n + .5) * TILE);
    list.push({ group, fleet, x: a, z: b });
    root.add(group);
  }
  wire(root);
  scene.add(root);
  let at = null;
  return {
    root, boats: boats.length,
    enter(key) {
      at = key;
      const [x, z] = convert('civic', key, 0, 0);
      root.position.set(x, 0, z);
      root.rotation.y = MAPS.civic.angle - MAPS[key].angle;
      root.updateMatrixWorld(true);
    },
    // On foot only the mapped district is drawn, so its docks are too. From the air, all of them.
    update(camera, flying) {
      if (!at) return;
      const [x, z] = convert(at, 'civic', camera.position.x, camera.position.z), [far, near] = mobile ? FAR.map(v => v / 2) : FAR;
      for (const t of list) {
        const d = Math.hypot(t.x - x, t.z - z) - TILE * .7;
        t.group.visible = d < far && (flying || within(MAPS[at], ...convert('civic', at, t.x, t.z), -250));
        t.fleet.visible = d < near;
      }
    },
  };
}

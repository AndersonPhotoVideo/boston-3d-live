import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';

const { sin, cos, PI } = Math, TAU = PI * 2;

export function createProps(G) {
  const { T } = G, geos = new Map(), signs = new Map(), idle = new Map();
  const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .02, side: T.DoubleSide });
  const metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .55 });
  const water = new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide, emissive: '#7fa9bd', emissiveIntensity: .12 });
  const glow = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, depthWrite: false, side: T.DoubleSide }), LIT = new Set(['mark', 'bay', 'drop']);
  const tint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  const box = (w, h, d, x, y, z, c, rx = 0, ry = 0, rz = 0) => tint(new T.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z), c);
  const tube = (a, b, h, x, y, z, c, n = 12, rx = 0, rz = 0) => tint(new T.CylinderGeometry(a, b, h, n).rotateX(rx).rotateZ(rz).translate(x, y, z), c);
  const ball = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => tint(new T.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z), c);
  const hoop = (r, t, x, y, z, c, rx = 0, ry = 0, n = 20) => tint(new T.TorusGeometry(r, t, 8, n).rotateX(rx).rotateY(ry).translate(x, y, z), c);
  const wheel = (r, x, z, w = .3) => [tube(r, r, w, x, r, z, '#141416', 18, 0, PI / 2), tube(r * .52, r * .52, w + .03, x, r, z, '#a9b0b4', 10, 0, PI / 2)];
  const limb = (r, a, b, c, e = r) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = v.length(), g = new T.CylinderGeometry(e, r, l, 9).translate(0, l / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); return tint(g.translate(...a), c); };
  const BR = '#5d6f57', BD = '#46563f', BL = '#7f9478';
  const bronze = (left, right, more = []) => [
    limb(.12, [-.14, .1, 0], [-.12, .92, 0], BR, .15), limb(.12, [.14, .1, .06], [.12, .92, 0], BR, .15), box(.17, .12, .36, -.14, .06, -.07, BD), box(.17, .12, .36, .14, .06, -.01, BD),
    tint(new T.CylinderGeometry(.27, .4, .75, 14, 1, true).scale(1, 1, .78).translate(0, 1.08, .03), BR), ball(.29, 0, 1.45, 0, BR, 1, 1.05, .74), box(.1, .5, .06, 0, 1.4, -.2, BL), ball(.115, 0, 1.92, -.01, BL, .92, 1.15, 1), tube(.075, .09, .16, 0, 1.76, 0, BL), ball(.035, 0, 1.91, -.125, BL), ball(.13, 0, 1.95, .05, BD, 1, 1, .9), tube(.05, .02, .2, 0, 1.75, .17, BD),
    tube(.27, .27, .035, 0, 2.04, 0, BD, 3), tube(.12, .14, .13, 0, 2.09, 0, BD), limb(.075, [-.29, 1.62, 0], left[0], BR), limb(.065, left[0], left[1], BR), ball(.065, ...left[1], BL), limb(.075, [.29, 1.62, 0], right[0], BR), limb(.065, right[0], right[1], BR), ball(.065, ...right[1], BL), ball(.105, -.27, 1.59, 0, BR), ball(.105, .27, 1.59, 0, BR), ball(.076, ...left[0], BR), ball(.076, ...right[0], BR), ...more];
  const rest = [[-.37, 1.32, .02], [-.3, 1.05, -.12]];

  const make = {
    mover: () => [box(2.2, 1.2, 1.7, 0, 1.15, -2.95, '#e8743b'), box(2.1, .85, 1.35, 0, 2.05, -2.8, '#e8743b'), box(1.9, .62, .06, 0, 2.05, -3.5, '#22303a', -.12), box(2.14, .5, .8, 0, 2.08, -2.85, '#22303a'), box(2.3, .3, .2, 0, .62, -3.82, '#33363a'), box(.34, .22, .06, -.8, 1.02, -3.82, '#fff3cf'), box(.34, .22, .06, .8, 1.02, -3.82, '#fff3cf'),
      box(2.4, .16, 5.4, 0, .92, .85, '#7b5a36'), box(.07, 1.9, 5.4, -1.17, 1.93, .85, '#f3efe2'), box(.07, 1.9, 5.4, 1.17, 1.93, .85, '#f3efe2'), box(2.4, 1.9, .07, 0, 1.93, -1.82, '#f3efe2'), box(.09, .1, 5.4, -1.17, 2.84, .85, '#e8743b'), box(.09, .1, 5.4, 1.17, 2.84, .85, '#e8743b'), box(.9, .3, 5.2, 0, .68, .85, '#2a2c2f'), box(.3, .2, .06, -.95, .95, 3.57, '#c81e1e'), box(.3, .2, .06, .95, .95, 3.57, '#c81e1e'),
      box(.9, .8, .8, -.55, 1.42, -.9, '#c79358'), box(.7, .6, .7, .6, 1.32, .4, '#c79358'), ...wheel(.46, -1.02, -2.9), ...wheel(.46, 1.02, -2.9), ...wheel(.46, -1.0, 2.1, .42), ...wheel(.46, 1.0, 2.1, .42)],
    slat: () => [box(2.44, .05, .9, 0, 0, -.45, '#dfe3e4'), box(2.46, .055, .07, 0, 0, -.86, '#e8743b')],
    spout: () => [tint(new T.LatheGeometry([[.42, 0], [.3, .12], [.27, .5], [.34, .8], [.5, .93], [.3, 1], [0, 1.02]].map(q => new T.Vector2(...q)), 12), '#dff3ff'), tint(new T.CylinderGeometry(.12, .2, .96, 7).translate(0, .48, 0), '#ffffff'), ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = .75 + (i * 7 % 5) * .24, u = .98 + (i % 3) * .05, d = .3 + (i * 3 % 7) * .07, at = (k, y) => new T.Vector3(sin(a) * r * k, y, cos(a) * r * k); return tint(new T.TubeGeometry(new T.CatmullRomCurve3([at(.1, .82), at(.45, u), at(.8, u - .08), at(1, d)]), 9, .05 + (i % 4) * .018, 5), i % 2 ? '#dff3ff' : '#ffffff'); })],
    toque: () => [tube(.115, .11, .12, 0, .06, 0, '#ffffff'), ball(.17, 0, .19, 0, '#ffffff', 1, .7, 1)],
    post: () => [box(.3, 4.2, .3, 0, 2.1, 0, '#5c6166'), box(.7, .3, .7, 0, .15, 0, '#8f8f8a'), ...[.6, 1.2, 1.8].map(y => box(.33, .3, .33, 0, y, 0, '#ffc21f'))],
    beam: () => [box(1, .42, .3, 0, 0, 0, '#ffc21f'), ...Array.from({ length: 10 }, (_, i) => box(.045, .425, .31, -.45 + i * .1, 0, 0, '#17181a', 0, 0, 0))],
    couch: () => [box(2, .34, .85, 0, .3, 0, '#8d3f5d'), box(2, .55, .24, 0, .64, .34, '#7d3450'), box(.24, .5, .85, -.98, .42, 0, '#7d3450'), box(.24, .5, .85, .98, .42, 0, '#7d3450'), box(.84, .14, .6, -.44, .52, -.06, '#a5506f'), box(.84, .14, .6, .44, .52, -.06, '#a5506f')],
    tv: () => [box(1.5, .88, .08, 0, .6, 0, '#101216'), box(1.4, .78, .09, 0, .6, 0, '#27405c'), box(.5, .06, .3, 0, .03, 0, '#101216'), box(.08, .2, .08, 0, .12, 0, '#101216')],
    carton: () => [box(.72, .62, .72, 0, .31, 0, '#c79358'), box(.12, .63, .73, 0, .315, 0, '#e2c48e'), box(.35, .16, .73, 0, .36, 0, '#7a3b1e')],
    mattress: () => [box(1.5, .28, 2, 0, .14, 0, '#f1efe8'), box(1.52, .05, 2.02, 0, .14, 0, '#8fb4d9'), ball(.3, .3, .29, .4, '#d8c98f', 1, .04, .8)],
    toilet: () => [tube(.17, .13, .36, 0, .2, .04, '#f7f7f2', 18), ball(.24, 0, .4, -.04, '#f7f7f2', 1, .42, 1.25), hoop(.19, .035, 0, .47, -.06, '#ece9df', PI / 2), box(.44, .42, .2, 0, .66, .32, '#f7f7f2'), box(.47, .05, .23, 0, .88, .32, '#ece9df')],
    lamp: () => [tube(.16, .18, .04, 0, .02, 0, '#b98a2f'), tube(.02, .02, 1.3, 0, .67, 0, '#b98a2f', 6), tube(.14, .27, .32, 0, 1.42, 0, '#ffe6a8')],
    donut: () => [hoop(1.24, .86, 0, 0, 0, '#c98945', 0, PI / 2, 40), tint(new T.TorusGeometry(1.24, .8, 14, 40).scale(1, 1, .8).rotateY(PI / 2).translate(.24, 0, 0), '#ff6fae'), ...Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, r = 1.24 + .5 * sin(i * 5.1), h = .24 + .62 * cos(Math.asin((r - 1.24) / .8)); return box(.07, .3, .09, h, sin(a) * r, cos(a) * r, ['#ffffff', '#ffd83d', '#4bb7f0', '#7be07f', '#8f3df0'][i % 5], i * 1.7); })],
    hole: () => [ball(.26, 0, .26, 0, '#c98945'), ball(.262, 0, .3, 0, '#fff2f7', .97, .8, .97)],
    chair: () => [box(.52, .03, .5, 0, .42, 0, '#2f9e6e'), box(.52, .55, .03, 0, .72, .24, '#2f9e6e', .18), ...[-.12, 0, .12].map(x => box(.05, .56, .035, x, .72, .235, '#f4efe0', .18)), ...[[-.27, -.22], [.27, -.22], [-.27, .24], [.27, .24]].map(([x, z]) => tube(.016, .016, .62, x, .31, z, '#d8dde0', 6)), box(.05, .03, .5, -.29, .62, 0, '#d8dde0'), box(.05, .03, .5, .29, .62, 0, '#d8dde0')],
    cone: () => [box(.42, .04, .42, 0, .02, 0, '#23211f'), tube(.035, .16, .66, 0, .36, 0, '#ff5a17'), tube(.082, .108, .12, 0, .38, 0, '#f6f2e8')],
    ironing: () => [box(1.25, .05, .36, 0, .86, 0, '#7fb4e8'), box(.03, 1.08, .03, -.1, .43, 0, '#c9ced1', 0, 0, .75), box(.03, 1.08, .03, .1, .43, 0, '#c9ced1', 0, 0, -.75)],
    arch: () => [tint(new T.TorusGeometry(3.3, .5, 10, 26, PI).scale(1, 1.05, .8).translate(0, .1, 0), '#1f58c4'), tint(new T.TorusGeometry(3.3, .515, 10, 8, PI * .3).scale(1, 1.05, .8).rotateZ(PI * .35).translate(0, .1, 0), '#ffd21f'), box(1.5, .5, 1.5, -3.3, .25, 0, '#1f58c4'), box(1.5, .5, 1.5, 3.3, .25, 0, '#1f58c4')],
    ribbon: () => [box(1, .1, .015, 0, 1.08, 0, '#ffd21f')],
    lid: () => [tube(.42, .42, .07, 0, .035, 0, '#4c5054', 22), ...[.14, .27, .37].map(r => hoop(r, .012, 0, .073, 0, '#2f3235', PI / 2))],
    pub: () => [box(2.1, .22, 5.2, 0, .62, 0, '#6b3a1d'), box(.62, .7, 4, 0, 1.2, .2, '#8a5228'), box(.86, .08, 4.2, 0, 1.58, .2, '#c98d4a'), ...[-.95, .95].flatMap(x => [-2.4, 0, 2.4].map(z => tube(.045, .045, 1.9, x, 1.68, z, '#ff5fa2', 8))), ...Array.from({ length: 9 }, (_, i) => box(2.4, .1, .6, 0, 2.68, -2.4 + i * .6, i % 2 ? '#fff4f8' : '#ff5fa2')), ...[-1.02, 1.02].flatMap(x => [-1.5, -.4, .7, 1.8].map(z => tube(.19, .19, .1, x * .8, 1.06, z, '#23211f'))), ...[-1.6, -.8, 0, .8, 1.6].map((z, i) => tube(.05, .042, .16, (i % 2 - .5) * .4, 1.7, z, ['#f2a81d', '#ff7fae'][i % 2], 8)), tube(.2, .2, .5, 0, 1.85, 1.9, '#d8dde0'), ...wheel(.4, -.9, -1.9, .2), ...wheel(.4, .9, -1.9, .2), ...wheel(.4, -.9, 1.9, .2), ...wheel(.4, .9, 1.9, .2), ball(.24, -.9, 2.95, -2.5, '#ff2f86', 1, 1.2, 1), ball(.24, .9, 2.98, -2.5, '#ffd23c', 1, 1.2, 1), ball(.24, 0, 3.0, 2.5, '#ff2f86', 1, 1.2, 1)],
    door: () => [box(.06, 1.35, .8, 0, .7, .4, '#5f6d62'), box(.07, .1, .16, .01, .7, .66, '#c9ced1')],
    plinth: () => [box(1.5, .3, 1.5, 0, .15, 0, '#8d8a83'), box(1.15, .95, 1.15, 0, .75, 0, '#a19d94'), box(1.35, .16, 1.35, 0, 1.28, 0, '#8d8a83'), box(.8, .4, .03, 0, .8, -.59, '#6f6233')],
    general0: () => bronze(rest, [[.45, 1.38, -.18], [.38, 1.66, -.42]], [limb(.02, [.38, 1.3, -.42], [.38, 2.1, -.42], BD)]),
    general1: () => bronze(rest, [[.42, 1.5, -.3], [.3, 1.55, -.66]], [limb(.02, [.3, 1.55, -.66], [.28, 1.56, -.78], BL)]),
    general2: () => bronze([[-.52, 1.35, .05], [-.24, 1.18, .02]], [[.5, 1.45, -.12], [.27, 1.72, -.24]], [tube(.05, .038, .15, .2, 1.76, -.27, '#f3ede0'), tube(.052, .046, .06, .2, 1.76, -.27, '#e2632a')]),
    general3: () => bronze(rest, [[.38, 1.3, -.24], [.28, 1.22, -.6]], [ball(.09, .28, 1.24, -.66, BL, 1, .25, 1.2), box(.12, .01, .06, .28, 1.27, -.66, '#4c9a5b')]),
    mark: () => [tint(new T.RingGeometry(.86, 1, 40).rotateX(-PI / 2), '#ffd21f'), tint(new T.RingGeometry(.1, .16, 20).rotateX(-PI / 2), '#ffd21f')],
    drop: () => [tint(new T.RingGeometry(.86, 1, 40).rotateX(-PI / 2), '#ffd21f'), ...[0, 1, 2, 3].map(i => box(.035, 2.3, .035, cos(i * PI / 2 + .78) * .93, 1.15, sin(i * PI / 2 + .78) * .93, '#ffd21f'))],
    bay: () => [box(.09, .012, 4.6, -1.05, 0, 0, '#ffd21f'), box(.09, .012, 4.6, 1.05, 0, 0, '#ffd21f'), box(2.1, .012, .09, 0, 0, -2.3, '#ffd21f'), box(2.1, .012, .09, 0, 0, 2.3, '#ffd21f')],
    stall: () => [box(1.25, .05, .55, 0, .92, 0, '#1f4d3a'), box(1.27, .22, .57, 0, .82, 0, '#1f4d3a'), box(.5, .8, .42, -.3, .4, 0, '#b5651d'), box(.5, .8, .42, .3, .4, 0, '#c2773a'), box(.52, .06, .44, -.3, .5, 0, '#8d4a12'), box(.52, .06, .44, .3, .22, 0, '#8d4a12')],
    bowl: () => [tint(new T.LatheGeometry([[0, .15], [.07, .15], [.1, .12], [.125, .05], [.135, 0]].map(q => new T.Vector2(...q)), 20), '#f4efe2'), hoop(.133, .008, 0, .006, 0, '#c23b32', PI / 2, 0, 24), tube(.055, .055, .018, 0, .157, 0, '#f4efe2', 16)],
    clam: () => [ball(.05, 0, .02, 0, '#c9b79a', 1.1, .42, .85), ball(.048, 0, .034, .004, '#a8927a', 1.08, .4, .83)],
    landing: () => [...Array.from({ length: 9 }, (_, i) => box(2.6, .03, .06, 0, 0, -.46 + i * .115, '#23262a')), box(.05, .06, 1.02, -1.3, 0, 0, '#23262a'), box(.05, .06, 1.02, 1.3, 0, 0, '#23262a'), box(2.65, .045, .045, 0, 1, -.5, '#23262a'), box(2.65, .035, .035, 0, .52, -.5, '#23262a'), ...[-1.3, 1.3].flatMap(x => [box(.04, .045, 1, x, 1, 0, '#23262a'), box(.03, .035, 1, x, .52, 0, '#23262a')]), ...Array.from({ length: 11 }, (_, i) => box(.022, 1, .022, -1.3 + i * .26, .5, -.5, '#23262a')), limb(.025, [-1.2, 0, -.45], [-1.2, -.8, .5], '#23262a'), limb(.025, [1.2, 0, -.45], [1.2, -.8, .5], '#23262a')],
    bucket: () => [tint(new T.LatheGeometry([[0, .38], [.17, .38], [.165, .34], [.145, 0]].map(q => new T.Vector2(...q)), 20), '#f2f2ee'), hoop(.172, .012, 0, .02, 0, '#d9d9d2', PI / 2), hoop(.166, .008, 0, .3, 0, '#c9c9c2', PI / 2), box(.2, .12, .005, 0, .2, -.158, '#2f6fb5')],
    hat: () => [tube(.12, .13, .1, 0, .05, 0, '#3b2f25', 18), tint(new T.RingGeometry(.1, .22, 24).rotateX(-PI / 2).translate(0, .1, 0), '#3b2f25'), box(.1, .012, .05, .02, .09, .02, '#7fa86b', 0, .4), box(.1, .012, .05, -.03, .095, -.02, '#7fa86b', 0, -.7)],
    teeth: () => [tint(new T.TorusGeometry(.045, .016, 8, 14, PI).rotateX(PI / 2), '#f2a0a0'), tint(new T.TorusGeometry(.045, .011, 8, 14, PI).rotateX(PI / 2).translate(0, .014, 0), '#ffffff'), tint(new T.TorusGeometry(.042, .011, 8, 14, PI).rotateX(PI / 2).translate(0, -.012, 0), '#ffffff')],
    ticket: () => [box(.16, .004, .07, -.02, 0, 0, '#f1ead8', 0, .2), box(.16, .004, .07, .02, .006, .01, '#d8e6f1', 0, -.15)],
    crumple: () => [box(1.0, .34, .85, -.62, .3, 0, '#8d3f5d', 0, .3), box(1.0, .5, .22, -.62, .6, .3, '#7d3450', 0, .3), box(1.0, .34, .85, .68, .3, .1, '#8d3f5d', 0, -.4), box(1.0, .5, .22, .68, .6, .42, '#7d3450', 0, -.4)],
    cup: () => [tube(.05, .038, .13, 0, .065, 0, '#e6f3ff')],
    barrel: () => [tint(new T.LatheGeometry([[0, 0], [.25, 0], [.29, .16], [.315, .33], [.29, .5], [.25, .66], [.25, .62], [0, .62]].map(q => new T.Vector2(...q)), 14), '#7a4a24'), ...[.1, .24, .42, .56].map((y, i) => hoop(i % 3 ? .308 : .278, .014, 0, y, 0, '#3a3d3f', PI / 2))],
    musket: () => [limb(.022, [0, -.55, .06], [0, .85, 0], '#8d9498', .016), limb(.035, [0, -.62, .09], [0, .35, .02], '#6b3a1d', .024), limb(.008, [0, .85, 0], [0, 1.18, -.01], '#dfe5e8', .003)],
  };
  const SHINY = new Set(['lid', 'general0', 'general1', 'general2', 'general3', 'musket']);
  function geo(name) {
    let g = geos.get(name); if (g) return g;
    const parts = make[name](); for (const p of parts) for (const k of Object.keys(p.attributes)) if (!['position', 'normal', 'color'].includes(k)) p.deleteAttribute(k);
    g = mergeGeometries(parts, false); for (const p of parts) p.dispose(); geos.set(name, g); return g;
  }
  function mesh(name) {
    const m = idle.get(name)?.pop() || new T.Mesh(geo(name), SHINY.has(name) ? metal : LIT.has(name) ? glow : name === 'spout' ? water : paint); m.name = 'Chaos ' + name; m.userData.kind = name; m.castShadow = !G.mobile && name !== 'spout'; m.visible = true; m.scale.setScalar(1); m.rotation.set(0, 0, 0, 'YXZ'); G.light.wire?.(m); return m;
  }
  const todo = Object.keys(make);
  function heat() {
    const g = new T.Group(); for (const n of ['couch', 'spout', 'lid']) if (make[n]) g.add(mesh(n)); g.add(sign(['SAME BRIDE,', 'THIRD TRY'], 2.2, .62, { bg: '#ff5fa2', ink: '#ffffff' })); G.host.post?.compile?.(g); for (const m of [...g.children]) give(m);
  }
  function warm() {
    let n; while ((n = todo.pop())) if (!geos.has(n)) { geo(n); return true; } return false;
  }
  function give(m) { m.removeFromParent(); const k = m.userData.kind; if (!k) return; for (const c of [...m.children]) c.removeFromParent(); (idle.get(k) || idle.set(k, []).get(k)).push(m); }

  function sign(lines, w, h, { bg = '#ffcf1f', ink = '#17181a', edge = ink, tilt = false } = {}) {
    const key = [lines, w, h, bg, ink].join('|'); let s = signs.get(key);
    if (!s) {
      const c = document.createElement('canvas'), W = 512, H = Math.round(512 * h / w); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, W, H); if (edge) { g.strokeStyle = edge; g.lineWidth = 12; g.strokeRect(10, 10, W - 20, H - 20); }
      g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length, row = (H - 40) / n;
      lines.forEach((t, i) => { let px = row * .86; g.font = `900 ${px}px "G Hub",Impact,"Arial Black",sans-serif`; const m = g.measureText(t).width; if (m > W - 56) { px *= (W - 56) / m; g.font = `900 ${px}px "G Hub",Impact,"Arial Black",sans-serif`; } g.fillText(t, W / 2, 20 + row * (i + .54)); });
      const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; signs.set(key, s = { geo: new T.PlaneGeometry(w, h), mat: new T.MeshStandardMaterial({ map, roughness: .7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .12 }) });
    }
    const m = new T.Mesh(s.geo, s.mat); G.light.wire?.(m); return m;
  }
  return { mesh, heat, warm, give, sign, geo, paint, metal, names: Object.keys(make), get idle() { let n = 0; for (const l of idle.values()) n += l.length; return n; } };
}

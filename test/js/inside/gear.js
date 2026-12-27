import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import { place as bone, HEAD } from '../life/people-motion.js';

let mat = null;
const PI = Math.PI;

export function parts(T) {
  const ink = (g, hex) => { const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
  const put = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => ink(g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z), c);
  return {
    put,
    box: (w, h, d, c, ...at) => put(new T.BoxGeometry(w, h, d), c, ...at),
    ball: (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => put(new T.SphereGeometry(r, 14, 10).scale(sx, sy, sz), c, x, y, z),
    dome: (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => put(new T.SphereGeometry(r, 20, 8, 0, PI * 2, 0, PI / 2).scale(sx, sy, sz), c, x, y, z),
    cone: (a, b, h, c, x, y, z, ...turn) => put(new T.CylinderGeometry(a, b, h, 20), c, x, y, z, ...turn),
    ring: (r, t, c, x, y, z, rx = PI / 2, ry = 0, rz = 0, arc = PI * 2) => put(new T.TorusGeometry(r, t, 8, 24, arc), c, x, y, z, rx, ry, rz),
  };
}

const R = .108, Y = .135, Z = -.022;
const HATS = {
  beanie: (p, c) => [p.dome(R + .006, c, 0, Y - .005, Z, 1, 1.05, 1.16), p.cone(R + .01, R + .008, .045, c, 0, Y + .005, Z), p.ball(.03, '#f2efe6', 0, Y + .13, Z)],
  cap: (p, c) => [p.dome(R + .004, c, 0, Y, Z, 1, .88, 1.14), p.put(peak(p.T, .115, .13), c, 0, Y + .008, Z - .07), p.ball(.01, c, 0, Y + .1, Z)],
  backcap: (p, c) => [p.dome(R + .004, c, 0, Y, Z, 1, .88, 1.14), p.put(peak(p.T, .115, .13).rotateY(PI), c, 0, Y + .008, Z + .07), p.ball(.01, c, 0, Y + .1, Z)],
  visor: (p, c) => [p.ring(R + .008, .014, c, 0, Y + .02, Z), p.put(peak(p.T, .115, .13), c, 0, Y + .01, Z - .07)],
  paper: (p, c) => [p.box(.13, .075, .25, c, 0, Y + .055, Z), p.box(.136, .02, .256, '#e8489a', 0, Y + .03, Z)],
  chef: (p, c) => [p.cone(R + .008, R + .004, .1, c, 0, Y + .06, Z), p.ball(.13, c, 0, Y + .15, Z, 1, .6, 1.05)],
  traffic: (p) => [p.cone(.02, .1, .3, '#ff5a1f', 0, Y + .2, Z), p.cone(.052, .068, .06, '#f4f1ea', 0, Y + .2, Z), p.box(.27, .02, .27, '#ff5a1f', 0, Y + .05, Z)],
  lobster: (p) => [p.dome(R + .008, '#d8281c', 0, Y - .01, Z, 1, .9, 1.14), p.ball(.07, '#d8281c', 0, Y + .11, Z, .9, .75, 1.5), ...[-1, 1].flatMap(s => [p.cone(.014, .014, .13, '#b81d13', s * .11, Y + .11, Z - .03, 0, 0, s * -1.1), p.ball(.05, '#d8281c', s * .19, Y + .17, Z - .05, .65, 1.25, .6), p.ball(.028, '#d8281c', s * .155, Y + .2, Z - .06, .6, 1.3, .6), p.ball(.014, '#111111', s * .035, Y + .18, Z - .09), p.cone(.004, .004, .2, '#b81d13', s * .06, Y + .22, Z - .1, -.7, 0, s * -.35), ...[0, 1, 2].map(i => p.cone(.006, .006, .1, '#b81d13', s * .1, Y + .06, Z + .03 + i * .035, 0, 0, s * -.9))]), ...[0, 1, 2].map(i => p.ball(.055 - i * .008, '#c9231a', 0, Y + .1 - i * .02, Z + .12 + i * .05, 1, .6, .7)), p.box(.13, .012, .07, '#d8281c', 0, Y + .04, Z + .28)],
  tricorn: (p, c) => [p.dome(R + .006, c, 0, Y, Z, 1, .85, 1.1), ...[0, 1, 2].map(i => p.put(new p.T.BoxGeometry(.26, .085, .012).rotateX(-.25).translate(0, .04, -.125).rotateY(i * PI * 2 / 3), c, 0, Y, Z)), ...[0, 1, 2].map(i => p.put(new p.T.BoxGeometry(.26, .01, .016).rotateX(-.25).translate(0, .083, -.136).rotateY(i * PI * 2 / 3), '#c79a3c', 0, Y, Z))],
  shark: (p) => [p.dome(R + .01, '#7d8e9b', 0, Y - .01, Z, 1, 1, 1.2), p.put(new p.T.ConeGeometry(.07, .17, 4).scale(.25, 1, 1).rotateX(.35), '#6b7c89', 0, Y + .16, Z + .02), ...[-1, 1].map(s => p.ball(.014, '#111111', s * .075, Y + .06, Z - .1)), ...Array.from({ length: 9 }, (_, i) => p.put(new p.T.ConeGeometry(.012, .03, 4).rotateX(PI), '#ffffff', Math.sin((i - 4) * .3) * .108, Y - .012, Z - Math.cos((i - 4) * .3) * .126))],
  crown: (p) => [p.cone(R + .012, R + .004, .05, '#e0b13f', 0, Y + .05, Z), ...Array.from({ length: 8 }, (_, i) => p.put(new p.T.ConeGeometry(.024, .06, 4), '#e0b13f', Math.sin(i * PI / 4) * (R + .008), Y + .1, Z + Math.cos(i * PI / 4) * (R + .008))), ...Array.from({ length: 4 }, (_, i) => p.ball(.011, ['#c02638', '#2857b8'][i % 2], Math.sin(i * PI / 2) * (R + .014), Y + .05, Z + Math.cos(i * PI / 2) * (R + .014)))],
  donut: (p) => [p.ring(.1, .05, '#c98a4b', 0, Y + .09, Z), p.ring(.1, .047, '#ff6fae', 0, Y + .101, Z), ...Array.from({ length: 22 }, (_, i) => p.box(.006, .006, .022, ['#ffffff', '#ffd23f', '#43c6db', '#7bd64a'][i % 4], Math.sin(i * 2.4) * (.075 + i % 3 * .025), Y + .145, Z + Math.cos(i * 2.4) * (.075 + i % 3 * .025), 0, i * 1.7))],
  cowboy: (p, c) => [p.put(new p.T.CylinderGeometry(.2, .19, .012, 28).scale(.85, 1, 1.05), c, 0, Y + .02, Z), p.cone(.085, R + .004, .13, c, 0, Y + .08, Z), p.cone(R + .008, R + .008, .02, '#3a2416', 0, Y + .035, Z)],
  bun: (p, c) => [p.ball(.055, c, 0, Y + .1, Z + .075), p.cone(.004, .004, .19, '#8b5a2b', 0, Y + .11, Z + .075, 0, 0, 1.2)],
  headset: (p) => [p.ring(R + .012, .009, '#1b1c20', 0, Y - .03, Z, 0, 0, 0, PI), ...[-1, 1].map(s => p.cone(.034, .034, .026, '#1b1c20', s * (R - .012), Y - .04, Z, 0, 0, PI / 2)), p.cone(.004, .004, .1, '#1b1c20', -.085, Y - .08, Z - .06, 1.2, 0, 0)],
  goggles: (p) => [p.ring(R + .005, .009, '#2a2422', 0, Y + .03, Z), ...[-1, 1].flatMap(s => [p.cone(.035, .035, .035, '#8a6a3a', s * .042, Y + .035, Z - .115, PI / 2), p.cone(.028, .028, .038, '#55e0c8', s * .042, Y + .035, Z - .117, PI / 2)])],
  crossbelts: (p, c) => [...[-1, 1].map(s => p.put(new p.T.TorusGeometry(1, .075, 6, 40).rotateX(PI / 2).scale(.235, .42, .182).rotateZ(s * .82), c, 0, .02, .008)), p.box(.055, .06, .014, '#e0b84a', 0, .015, -.178), p.box(.05, .12, .1, '#1c1a1a', .2, -.2, .06), ...[-1, 1].map(s => p.box(.15, .4, .025, '#a51c26', s * .083, -.47, .165, -.16, 0, s * .05))],
  shades: (p) => [p.box(.15, .012, .01, '#101114', 0, Y - .035, Z - .098), ...[-1, 1].flatMap(s => [p.box(.058, .042, .01, '#101114', s * .036, Y - .05, Z - .098), p.box(.006, .012, .1, '#101114', s * .077, Y - .038, Z - .05)])],
};

function peak(T, w, d) {
  const s = new T.Shape(); s.moveTo(-w * .85, 0); s.quadraticCurveTo(-w * .7, d, 0, d); s.quadraticCurveTo(w * .7, d, w * .85, 0); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: .006, bevelEnabled: false, curveSegments: 8 }).rotateX(-PI / 2);
}

export function wear(hat, a, d, o, J, B = HEAD) {
  const q = o + B * 8, at = bone([0, 0, 0], d, o, B, J[B * 3], J[B * 3 + 1], J[B * 3 + 2]);
  hat.position.set(a.x + at[0] * a.size, a.y + at[1] * a.size, a.z + at[2] * a.size); hat.quaternion.set(d[q], d[q + 1], d[q + 2], d[q + 3]); hat.scale.setScalar(a.size);
}
export const HAT_IDS = Object.keys(HATS);
export function gear(T, spec) {
  const [id, colour = '#22304a'] = spec.split(':'), p = Object.assign(parts(T), { T });
  mat ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
  const g = mergeGeometries((HATS[id] || HATS.cap)(p, colour)), m = new T.Mesh(g, mat);
  m.name = 'Hat'; m.receiveShadow = true;
  return m;
}

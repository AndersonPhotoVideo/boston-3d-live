import { KINDS } from '../life/traffic-cars.js';
import { vehicles, findVehicle } from '../vehicles/index.js';

const lin = hex => [16, 8, 0].map(s => { const v = (hex >> s & 255) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
export const paintOf = p => p == null ? null : Array.isArray(p) ? p : lin(typeof p === 'string' ? parseInt(p.replace('#', ''), 16) : p);

const STREET = {
  sedan: { k: 0, title: 'Beige Regret', m: 1480, pull: 1, grip: 1.1, voice: 1.12, top: 52 },
  hatch: { k: 1, title: 'Commuter Pod', m: 1230, pull: .96, grip: 1.12, voice: 1.38, top: 49 },
  suv: { k: 2, title: 'Soccer Tank', m: 1950, pull: 1.05, grip: 1.02, voice: .95, top: 51 },
  van: { k: 3, title: 'Box of Regrets', m: 2300, pull: .92, grip: .95, voice: .8, top: 45 },
  pickup: { k: 4, title: 'Overcompensator', m: 2150, pull: 1.12, grip: 1, voice: .78, top: 50, rear: 1 },
  bus: { k: 5, title: 'Shuttle Replacing Train', m: 9500, pull: .72, grip: .82, voice: .5, top: 34, rear: 1 },
  taxi: { k: 6, title: 'Flat Fare', m: 1560, pull: 1.12, grip: 1.05, voice: 1, top: 54, rear: 1 },
};
export const LOOKS = {
  ...Object.fromEntries(Object.keys(STREET).map(id => [id, { base: id }])),
  police: { base: 'sedan', title: 'Borrowed Cruiser', paint: lin(0xe9edf2), bar: 'police', livery: .1, boost: 1.3 },
  statie: { base: 'suv', title: 'Statie Special', paint: lin(0x27406b), bar: 'police', livery: .2, boost: 1.35 },
  wagon: { base: 'van', title: 'Paddy Wagon', paint: lin(0x141b2b), bar: 'police', livery: .3, boost: 1.2 },
  ambulance: { base: 'van', title: 'Wicked Hurt Wagon', paint: lin(0xf2f0ea), bar: 'medic', livery: .4, boost: 1.25 },
  tow: { base: 'pickup', title: 'Snow Emergency', paint: lin(0xd8b21c), bar: 'amber', boost: 1.1 },
  icecream: { base: 'van', title: 'Frosty Lies', paint: lin(0xf3a6c0), bar: 'amber', boost: 1 },
  goon: { base: 'suv', title: 'Condo Enforcer', paint: lin(0x0b0c0f), boost: 1.25 },
};
const byIndex = Object.keys(STREET);
export const nameOf = c => c.look || byIndex[c.kind] || 'sedan';
export const known = id => !!LOOKS[id] || !!findVehicle(id) || id === 'storrow-gt';
export const catalogue = () => [...Object.keys(LOOKS), ...vehicles.map(v => v.id)];

export function describe(id) {
  const look = LOOKS[id];
  if (!look) {
    const spec = findVehicle(id), t = spec?.tuning || {}, two = spec?.kind === 'two-wheel';
    const len = t.length || (two ? 1.9 : 4.6), wide = t.width || (two ? .8 : 1.9);
    return { id, spec, model: true, name: spec?.name || 'Storrow GT', hl: len / 2, hw: wide / 2, nose: .9, base: t.L || t.wheelbase || 2.4, R: t.Rr || .34, H: t.height || 1.3, mass: t.m0 || t.mass && 400 || 1450, pull: two ? 7 : 9, top: two ? 24 : 58 };
  }
  const s = STREET[look.base], k = KINDS[s.k];
  return { id, look: id, kind: s.k, name: look.title || s.title, hl: k.hl, hw: k.hw, nose: k.nose, base: k.base, R: k.R, H: k.H, mass: s.m, pull: 6.4 * s.pull * (look.boost || 1), top: s.top * (look.boost ? 1.08 : 1), paint: look.paint || null, bar: look.bar || null, livery: look.livery || 0 };
}

export function streetSpec(id) {
  const d = describe(id), s = STREET[LOOKS[id].base], k = KINDS[s.k], heavy = s.m / 1500, big = k.hl > 4, power = s.pull * (LOOKS[id].boost || 1) * heavy;
  const a0 = k.hl - k.nose, L = k.base, rear = s.rear ? 1 : .45;
  const tuning = {
    length: k.hl * 2, width: k.hw * 2, height: k.H, topKmh: s.top * 3.6,
    m0: s.m, L, a0, b0: L - a0, trackF: k.track * 2, trackR: k.track * 2, hCG0: big ? .9 : .5 + (k.H - 1.45) * .12,
    Izz0: s.m * (k.hl * k.hl + k.hw * k.hw) / 3 * 1.02, Iwr: 1.4 * heavy, kf: 46000 * heavy, kr: 44000 * heavy,
    mu0f: s.grip, mu0r: s.grip * (rear === 1 ? 1.06 : 1.1), FzNom: s.m * 2.45, kLoad: .12, Rf: k.R, Rr: k.R, Crr: .015, CdA: big ? 4.2 : .7 + (k.H - 1.45) * .5, ClA: 0,
    redline: big ? 3400 : 6300, idle: big ? 600 : 800, shiftUpRpm: big ? 3000 : 5850, shiftDownRpm: big ? 1300 : 2300,
    torqueTable: (big ? [[600, 900], [1200, 1300], [2000, 1350], [2800, 1200], [3400, 700]] : [[800, 250], [1800, 340], [3000, 395], [4200, 410], [5400, 380], [6300, 260]]).map(([r, n]) => [r, n * (big ? s.pull * 1.35 : power)]),
    gears: big ? [4.2, 2.5, 1.6, 1.1, .8] : [3.35, 2.12, 1.48, 1.12, .88, .7], finalDrive: big ? 4.6 : 3.55, reverse: 3, reverseMax: big ? 4 : 6.5, clutchCap: 900 * power * (big ? .5 : 1), shiftTime: big ? .3 : .16,
    brakeMax: s.m * 7.6, biasF: .6, driveRear: rear, driftAssist: rear === 1 && !big, thrExp: 1.15,
    steerK: big ? .66 : .57, steerFade: big ? .06 : .042, steerGrip: big ? 6.5 : 11 * s.grip, steerIn: big ? 2 : 4.2, steerOut: big ? 3 : 6,
    rollF: .55, suspRate: 8, poseGain: big ? 1.5 : 2.3, bounce: 52, bounceDamp: 4.6,
    radius: k.hw, nose: k.hl - k.hw, tail: -(k.hl - k.hw), midR: k.hw,
  };
  return {
    id: 'street-' + id, look: id, name: d.name, kind: 'car', street: d, voice: s.voice, tuning,
    frame: { dist: big ? 13.5 : 5.2 + k.hl * .5, height: big ? 4.6 : .95 + k.H * .72, look: big ? 9 : 5, lookY: k.H * .62, side: 0 },
    build(T) {
      const group = new T.Group(), body = new T.Group(), eye = new T.Object3D(), blank = () => new T.MeshStandardMaterial();
      eye.name = 'cockpitEye'; eye.position.set(0, k.H * .82, big ? k.hl - .1 : k.hl - 1.7); body.add(eye); group.add(body);
      const wheels = [0, 1, 2, 3].map(() => ({ steer: new T.Object3D(), spin: new T.Object3D(), r: k.R }));
      for (const [i, w] of wheels.entries()) { w.steer.position.set(i & 1 ? -k.track : k.track, k.R, i < 2 ? a0 : a0 - L); w.steer.add(w.spin); group.add(w.steer); }
      const materials = { head: blank(), tail: blank(), paint: blank() };
      Object.assign(group.userData, { body, wheels, materials, tailMat: materials.tail, hood: { x: 0, y: k.H * .9, z: big ? k.hl : k.hl - 1.5 }, lamps: [-1, 1].map(s => ({ x: s * k.lamp[2], y: k.lamp[0], z: k.hl })) });
      return group;
    },
  };
}

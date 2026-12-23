// Southie Smidge — a tiny city van in the shape of a Smart Fortwo.
// The shell is Kenney's CC0 van (see assets/vehicles/CREDITS.md), scaled onto the real footprint.
// Yellow panels, a dark roof, and a black belt stand in for the contrasting safety cell. No badges.
import { assembleCar } from './kit.js';

const modelUrl = new URL('../../assets/vehicles/smidge/model.glb', import.meta.url).href;

const tuning = {
  topKmh: 145,
  length: 2.70,
  width: 1.47,
  height: 1.33,
  feel: 'slow, tight, tippy',
  m0: 900,
  L: 1.492,
  a0: 0.80,
  b0: 0.692,
  trackF: 0.59,
  trackR: 0.59,
  hCG0: 0.55,
  Izz0: 520,
  Iwr: 0.55,
  kf: 28000,
  kr: 24000,
  mu0f: 0.95,
  mu0r: 0.86,
  FzNom: 2200,
  kLoad: 0.18,
  Rf: 0.295,
  Rr: 0.295,
  Crr: 0.016,
  CdA: 0.42,
  ClA: 0,
  redline: 5600,
  idle: 900,
  shiftUpRpm: 5000,
  shiftDownRpm: 2100,
  torqueTable: [
    [900, 48], [1600, 68], [2400, 82], [3200, 90], [4000, 86], [4800, 72], [5600, 52],
  ],
  gears: [2.55, 1.72, 1.24, 0.96, 0.78],
  finalDrive: 4.35,
  clutchC: 70,
  clutchCap: 130,
  brakeMax: 5200,
  biasF: 0.46,
  drive: 'rwd',
  steerK: 0.66,
  steerFade: 0.05,
  steerIn: 5.4,
  steerOut: 8,
  steerGrip: 13,
  rollF: 0.42,
  suspRate: 7,
  poseGain: 2.35,
  bounce: 48,
  bounceDamp: 4.2,
  radius: 0.85,
  nose: 1.15,
  tail: -1.05,
  midR: 0.75,
};

function dress() {
  // The two-tone is in the recolored palette: yellow cabin, dark lower body, dark roof.
}

async function build(THREE) {
  // Native van is 2.75 m long. 2.70 / 2.75 keeps the arches round.
  return assembleCar(THREE, modelUrl, tuning.a0, 2.70 / 2.75, dress);
}

export const southieSmidge = {
  id: 'southie-smidge',
  name: 'Southie Smidge',
  kind: 'car',
  build,
  tuning,
};

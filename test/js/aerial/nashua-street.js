import { JAIL, WARDS, STEPS, NOSE, TERRACE, NOTCH } from './nashua-rings.js';
import { jail } from './nashua-jail.js';
import { hospital } from './nashua-hospital.js';
import { nashuaGrounds } from './nashua-grounds.js';

const HOME = 'zakim';
export const nashuaStreet = [
  { name: 'Nashua Street Jail', home: HOME, outline: [JAIL], height: 28.2, wide: true, ghost: true, error: [.15, .9, 3.5], build: jail },
  { name: 'Nashua Street hospital', home: HOME, outline: [WARDS, STEPS, NOSE, TERRACE, NOTCH], height: 40.5, wide: true, ghost: true, error: [.15, .9, 3.5], build: hospital },
  nashuaGrounds,
];

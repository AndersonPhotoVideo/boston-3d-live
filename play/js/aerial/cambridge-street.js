import { frame, pot, trough, bollard, cafeTables, streetStretch } from './cambridge-parts.js';
import { cambridge } from './cambridge-plan.js';

const middle = k => {
  cafeTables(k, frame([112, -337.7], [131.7, -337.7]), [5.6, 8.9, 12.2, 15.2], { board: 18.2 });
  for (const x of [22, 30, 38, 54, 62]) trough(k, x, -338.6);
  for (const x of [157.2, 161.8, 166.3, 170.6, 178.3]) pot(k, x, -338.9, Math.round(x));
  for (const x of [43.6, 42.3, 48.4, 49.7]) bollard(k, x, -337);
  for (const x of [136.9, 146.1]) bollard(k, x, -338.4, '#d8a92c', '#232424');
};
const east = k => { for (const x of [214.5, 222.2, 227, 237.5]) pot(k, x, -337.6, Math.round(x), { r: .52, h: .58 }); };
const stretch = (name, x0, x1, more) => streetStretch(cambridge, 'Cambridge Street ' + name, x0, x1, -346, -302, { home: 'beacon', more });
export const cambridgeStreet = [stretch('west', -170, -14), stretch('middle', -14, 196, middle), stretch('east', 196, 420, east)];

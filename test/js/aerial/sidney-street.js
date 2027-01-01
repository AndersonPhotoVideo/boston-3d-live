import { streetStretch } from './cambridge-parts.js';
import { utilityLine } from './utility-line.js';
import { sidney, erie, SIDNEY_POLES, ERIE_POLES } from './sidney-plan.js';

const wires = ({ place }, points) => { const a = place([0, 0]), b = place([0, 1]), c = place([1, 0]); return k => utilityLine(k, points.map(place), [b[0] - a[0], b[1] - a[1]], { out: [c[0] - a[0], c[1] - a[1]] }); };
export const sidneyStreet = [
  streetStretch(sidney, 'Sidney Street furniture', 0, 166, -8, 6, { home: 'cambridgeport', more: wires(sidney, SIDNEY_POLES), height: 11 }),
  streetStretch(erie, 'Erie Street furniture', 0, 82, -8, 12, { home: 'cambridgeport', more: wires(erie, ERIE_POLES), height: 11 }),
];

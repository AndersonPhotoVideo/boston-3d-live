import { front } from './hanover-parts.js';
import { HANOVER } from './hanover-data.js';
import { SOUTH } from './hanover-shops1.js';
import { MIDDLE } from './hanover-shops2.js';
import { NORTH } from './hanover-shops3.js';

const strip = line => { const S = line.slice(1).map((b, i) => front(line[i], b)), z = S[S.length - 1]; return [...line, z.at(z.L, 1), S[0].at(0, 1)]; };
export const hanoverShops = Object.values({ ...SOUTH, ...MIDDLE, ...NORTH }).map(([name, build, keys]) => ({ name, home: 'civic', anchor: HANOVER[keys[keys.length >> 1]][0], outline: keys.map(k => strip(HANOVER[k])), height: 4.2, error: [.12, .7, 3], bare: true, open: true, build }));

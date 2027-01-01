import { tidy } from './kit.js';
import { announce, atlas, sheet, streetStretch } from './cambridge-parts.js';
import { globes } from './park-parts.js';
import { Glasshouse } from './glasshouse.js';
import { north, south } from './congress-plan.js';
import { bust } from './congress-parts.js';
import { RINGS, northSide, southSide } from './congress-buildings.js';
import { SIGNS } from './congress-signs.js';

function half(name, street, s0, s1, height, draw, keys, extra = []) {
  const bare = { ...street, plan: { ...street.plan, lamps: [] } };
  const stretch = streetStretch(bare, name + ' street', s0, s1, -16, 16, { home: 'civic', more(k) { const glow = []; for (const p of street.plan.lamps) bust(k, p.x, p.z, p.s, glow); globes(k, glow, .28, 5.5); } });
  const rings = keys.map(q => tidy(RINGS[q]));
  return {
    name, home: 'civic', wide: true, ghost: true, open: true, height, error: [.1, .35, 2], outline: [...rings, ...extra], walls: rings,
    build(k, at, world) {
      stretch.build(k, at, world);
      const A = k.lod > 1 ? null : atlas(k.T, 'congress', SIGNS, { size: 1024, scale: k.mobile ? 1 : 2 }), S = sheet(k.T), g = new Glasshouse(k, 1.3);
      S.on = (f, sign, t, o, y, w, flip = false) => { const r = A.at[sign], h = w / r[4], n = [f.n[0], 0, f.n[1]], a = t - w / 2, b = t + w / 2, P = flip ? [b, a, a, b] : [a, b, b, a]; S.add([f.at(P[0], o, y - h / 2), f.at(P[1], o, y - h / 2), f.at(P[2], o, y + h / 2), f.at(P[3], o, y + h / 2)], flip ? n.map(v => -v) : n, r); };
      draw({ k, g, s: S });
      if (k.lod > 1) return;
      g.finish();
      if (S.size) k.extras.push(S.mesh(A.material));
    },
  };
}
const NORTH = ['beacon', 'n26', 'n40', 'stone', 'tower', 'exchange', 'twelve', 'n99', 'n121', 'n34', 'n30', 'n145', 'n159'], SOUTH = ['n211', 'high', 'n230', 'n234'];
export const congressStreet = [half('Congress Street north', north, 0, 345, 156, northSide, NORTH), half('Congress Street south', south, 0, 200, 125, southSide, SOUTH)];
announce('congress', SIGNS, { size: 1024 });

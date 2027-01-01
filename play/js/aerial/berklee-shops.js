import { SURF, PROFILE, tidy, inset } from './kit.js';
import { front, slab, pane, face } from './theatres-parts.js';
import { place } from './avenue.js';
import { shopOf, shopRow } from './shop-row.js';

const row = (a, b, list, { from = .15, to = .15, ...o } = {}) => {
  const f = front(a, b), w = (f.L - from - to) / list.length;
  return list.map(([name, col, ink, extra], i) => shopOf(name, f.at(from + i * w + .08), f.at(from + (i + 1) * w - .08), col, ink, { offset: .3, ...o, ...extra }));
};
const bank = [[-852.5, 100.5], [-851.3, 122.5], [-828.8, 120.6], [-831, 97.5], [-849, 97.4]];
function hall(k) {
  const stone = '#cfc3a9', trim = '#ddd3bd', r = tidy(bank);
  k.prism(r, 0, 9.4, { wall: stone, finish: SURF.ASHLAR, bay: 4.2, floor: 9.4, win: [.56, .68], bars: [2, 3], recess: .55, glass: '#2d383c', refl: .3 }, false);
  k.sweep(r, 9.4, PROFILE.grand, trim);
  k.prism(inset(r, .5), 9.4, 12.6, { wall: stone, finish: SURF.ASHLAR, bay: 4.2, floor: 3.2, win: [.34, .4], recess: .3 }, false);
  k.sweep(inset(r, .5), 12.6, PROFILE.cornice, trim);
  k.roof(inset(r, .5), 12.6, { floor: '#a9aaa6', wall: stone, height: .9, coping: trim });
  if (k.lod === 2) return;
  r.forEach((a, i) => {
    const f = front(a, r[(i + 1) % r.length]); if (f.L < 9) return;
    const n = Math.round(f.L / 4.2), b = f.L / n;
    for (let j = 0; j <= n; j++) {
      const s = Math.min(f.L - .5, Math.max(.5, j * b)), c = f.at(s, .42);
      slab(k, f, s - .62, s + .62, 0, .95, 0, 1, trim, { finish: SURF.ASHLAR }); k.cyl(...c, .46, .4, 1, 7.3, trim, { seg: 14, cap: false }); slab(k, f, s - .58, s + .58, 0, .92, 7.3, 7.85, trim);
    }
    if (f.n[0] < -.8 || f.n[1] < -.8) {
      const s = f.L / 2;
      slab(k, f, s - 1.5, s + 1.5, .05, .4, 0, 4.6, trim, { finish: SURF.ASHLAR }); pane(k, f, s - 1.05, s + 1.05, .05, 3.7, '#3a2f26', { d: .42 });
      for (const u of [-.5, .5]) pane(k, f, s + u - .38, s + u + .38, .4, 2.5, '#4e6468', { d: .44, finish: SURF.WINDOW });
      face(k, f, s, 8.55, .1, Math.min(9, f.L - 3), .62, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#6a5d45'; c.font = `bold ${h * .8}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BERKLEE COLLEGE OF MUSIC', w / 2, h * .54, w * .96); });
    }
  });
}
const shops = [
  place('130 Massachusetts Avenue', bank, 13.5, hall),
  ...row([-885.5, 105.6], [-890.8, 106], [['Bank of America', '#f4f3ef', '#b3202f']]),
  ...row([-890.8, 106], [-898.3, 106.5], [['TAQUERIA', '#b8482a', '#fff4d9']]),
  ...row([-898.3, 106.5], [-911.1, 107.4], [['BURRITOS', '#3d5b34', '#fbeec0'], ['PHONES', '#a52465', '#ffffff']]),
  ...row([-917.1, 107.9], [-929.7, 108.8], [['BERKLEE BOOKS + MUSIC', '#4e8a63', '#fbf6df', { frame: '#22302b' }]]),
  ...row([-929.7, 108.8], [-936.4, 109.2], [['COFFEEHOUSE', '#4b3426', '#f3e2bd']]),
  ...row([-936.4, 109.2], [-942.3, 109.7], [['J.P. LICKS', '#6b3d7d', '#fff4d9']]),
  ...row([-954.7, 110.6], [-961.6, 111], [['Teriyaki House', '#8f2a26', '#fce3a4']]),
  ...row([-961.6, 111], [-967.8, 111.3], [['PIZZERIA', '#22433a', '#fff4d9']]),
  ...row([-967.8, 111.3], [-974.7, 111.6], [["Shah's Halal Food", '#c4581f', '#fff4d9']]),
  ...row([-877.2, 129.9], [-879, 106], [['NOODLE BAR', '#8f2a26', '#fce3a4'], ['BARBER', '#28292b', '#f4f0e6'], ['CAFE', '#2f4437', '#f1e6cc']]),
  ...row([-873.5, 159.4], [-874.5, 145.2], [['Love Art Sushi', '#2b2b2d', '#f0c9b0'], ['TATTOO', '#4a2f3b', '#f1e6cc']]),
  ...row([-872.9, 187.3], [-874.1, 175], [['Manhattan Bagel and Coffee', '#1f3f63', '#f7e2b0'], ['SMOOTHIES', '#c4581f', '#fff4d9']]),
  ...row([-871.4, 220.2], [-873.5, 191.4], [['Bank of America', '#f4f3ef', '#b3202f'], ["WENDY'S", '#b3202f', '#ffffff'], ['BERKLEE', '#2b2b2d', '#e8dcc0'], ["DUNKIN'", '#f6f1ea', '#d2562a']]),
  ...row([-870, 241], [-871.4, 220.2], [['BERKLEE PERCUSSION', '#8f2a26', '#fbeecb'], ['RECORDING', '#2d3550', '#efe3c4'], ['GUITARS', '#3b2a1f', '#e9c26b']]),
  ...row([-867.1, 273.3], [-867.9, 259.3], [['Choice Fine Wines', '#5b2033', '#f3e5c2'], ['DUMPLINGS', '#a3302a', '#fce3a4']]),
  ...row([-865.7, 293.4], [-867.1, 273.3], [['Citizens Bank', '#1f6a4a', '#ffffff'], ['EYE CARE', '#ece8dd', '#275a6a']]),
  ...row([-843.7, 198.6], [-841.6, 231.4], [['BERKLEE', '#2b2b2d', '#e8dcc0'], ['BERKLEE DINING HALL', '#8f2a26', '#fbeecb'], ['Tatte', '#f3f0e8', '#262626'], ['MUSIC LIBRARY', '#2d3550', '#efe3c4']], { from: .8, to: .8 }),
  ...row([-841, 259.7], [-837.9, 300.2], [['Christian Science Reading Room', '#e9e4d6', '#38424c'], ['SHEET MUSIC', '#2f4437', '#f1e6cc'], ['BERKLEE', '#2b2b2d', '#e8dcc0'], ['STUDIO', '#6a2f45', '#fbeee4']], { from: 1, to: 1 }),
  ...row([-837.9, 300.2], [-818.8, 310.1], [['BERKLEE', '#8f2a26', '#fbeecb'], ['PIANOS', '#2b2b2d', '#e9c26b']], { from: 1, to: 1 }),
  ...row([-808.4, 274.5], [-838.9, 259.1], [['CAFE', '#4b3426', '#f3e2bd'], ['RECORDS', '#2d3550', '#efe3c4'], ['BERKLEE', '#8f2a26', '#fbeecb']], { from: 1, to: 1 }),
  ...row([-879, 106], [-885.5, 105.6], [['MALATANG', '#a3302a', '#fce3a4']])
];
const near = shops.slice(1), side = h => { const x = h.outline[0][0][0], z = h.outline[0][0][1]; return z < 112 || x < -870 && z < 131 ? 'north' : x < -855 && z < 300 ? 'west' : 'east'; }, of = key => near.filter(h => side(h) === key);
export const berkleeShops = [shops[0], ...shopRow('Berklee shops on Boylston Street', of('north')), ...shopRow('Berklee shops on Massachusetts Avenue, west', of('west')), ...shopRow('Berklee shops on Massachusetts Avenue, east', of('east'))];

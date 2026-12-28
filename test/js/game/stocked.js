import { STOCK, HORNS } from './garage-stock.js';
import { OUTFITS, HATS } from './places-wear.js';
import { GADGETS } from './places-shops.js';
import { STASH } from './places-green.js';

const CASH = 1000000, ROUNDS = [640, 300, 120];

export function stock(G) {
  const { garage, places, ui } = G.mods, least = (o, k, n) => { o[k] = Math.max(o[k] || 0, n); };
  least(G.wallet, 'cash', CASH);
  if (garage) {
    const yard = G.store.garage, horns = HORNS.map(h => h.id);
    yard.secret = true; yard.nudge = 5;
    for (const c of STOCK) { garage.gift(c.id); garage.kit(c.id).horns = horns.slice(); }
  }
  if (places) {
    ROUNDS.forEach((n, i) => { const short = n - places.arms.spare[i]; if (!places.owns(i) || short > 0) places.arm(i, Math.max(0, short)); });
    const { closet, shops } = places, { mem } = shops;
    closet.data.own = OUTFITS.map(o => o.id); closet.data.hats = HATS.map(h => h.id);
    for (const g of GADGETS) least(mem.gear, g.id, 9);
    least(mem.gear, 'tkey', 1); least(mem, 'cannoli', 9);
    for (const s of STASH) least(mem.stash, s.id, 9);
    const dress = async () => {
      if (G.me.car) { ui.toast('Get out of the car to change.', { icon: 'shirt', tone: 'bad' }); return; }
      if (!G.claim('places')) { ui.toast('Finish this first.', { icon: 'shirt', tone: 'bad' }); return; }
      try { await closet.wardrobe(); } finally { G.release('places'); }
    };
    ui?.phone?.app('closet', { name: 'Closet', icon: 'shirt', colour: '#7a3fb0', order: 4, instead: dress });
  }
  G.dirty();
}

const CASH = 250000, CARS = ['banana-split', 'trustfund', 'brawler', 'compensator'];

export function welcome(G) {
  const gift = G.keep('friends', { given: false, told: false });
  if (!gift.given) {
    const yard = G.store.garage, more = Math.max(0, CASH - G.cash); G.wallet.cash += more; G.emit('cash', { n: more, silent: true });
    yard.nudge = 5;
    for (const id of CARS) G.mods.garage.gift(id);
    yard.current ||= CARS[0]; gift.given = true; G.dirty();
  }
  if (gift.told) return;
  const tell = () => {
    if (G.busy || G.paused || G.me.inside || !G.mods.story?.save.done.prologue) return void G.after(4, tell);
    gift.told = true; G.dirty();
    G.mods.ui?.toast?.('You own four cars. Phone, then Garage.', { icon: 'car', tone: 'good', ms: 6000 });
  };
  G.on('play', () => G.after(4, tell));
}

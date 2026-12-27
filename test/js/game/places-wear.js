export const OUTFITS = [
  { id: 'mack', name: 'Your usual', sub: 'Navy tee. Smells like the usual.', price: 0, fig: 'm1' },
  { id: 'track', name: 'Tracksuit of Champions', sub: 'Champions of what is unclear', price: 120, fig: 'm5', top: 0x1f6b45, low: 0x1f6b45, hat: 'beanie:#f2efe6' },
  { id: 'sox', name: 'Bleacher Creature', sub: 'Pre-stained with mustard', price: 90, fig: 'm4', top: 0xb3261c, low: 0x26344f, hat: 'cap:#1c2a4a' },
  { id: 'banker', name: 'Finance Bro', sub: 'Vest energy without the vest', price: 480, fig: 'm3', top: 0x26344f, low: 0xb8a88a, hat: 'shades' },
  { id: 'carol', name: "Aunt Carol's Sunday Best", sub: 'You will be asked to bring a dish', price: 160, fig: 'f3', top: 0x7a4a9a, low: 0x3a2a4a, hat: 'bun:#d9d4cc' },
  { id: 'runner', name: 'Marathon Liar', sub: 'You stopped at mile two', price: 140, fig: 'f1', top: 0xf2d21f, low: 0x15161a, hat: 'visor:#ff5a1f' },
  { id: 'paint', name: 'Freedom Fighter', sub: 'Tea sold separately', price: 350, fig: 'm6', top: 0x23418a, low: 0xe9e2d2, hat: 'tricorn:#1c1a1a' },
  { id: 'night', name: 'Club Regular', sub: 'Glows in photos and in court', price: 420, fig: 'f4', top: 0xff3dbb, low: 0x15101c, hat: 'headset' },
  { id: 'redcoat', name: 'The Wrong Army', sub: 'Technically stolen from a costume shop', price: 0, fig: 'm1', wear: 'turncoat', top: 0xb3202a, low: 0xe9e3d3, hat: 'tricorn:#1c1a1a', belt: 'crossbelts:#f1ece0' },
  { id: 'gold', name: 'New Money', sub: 'Everything gold but the credit score', price: 2500, fig: 'm4', top: 0xe0b13f, low: 0xe0b13f, hat: 'crown' },
];
export const HATS = [
  { id: '', name: 'No hat', sub: 'Let it breathe', price: 0 },
  { id: 'beanie:#1c2a4a', name: 'Pom-pom beanie', sub: 'Legally required from October', price: 25 },
  { id: 'backcap:#b3261c', name: 'Backwards cap', sub: 'Adds two years to your twenties', price: 30 },
  { id: 'cowboy:#8b5a2b', name: 'Cowboy hat', sub: 'For Allston cattle', price: 75 },
  { id: 'tricorn:#1c1a1a', name: 'Tricorn', sub: 'Tour guide or lunatic, you pick', price: 85 },
  { id: 'chef:#f7f4ec', name: 'Chef hat', sub: 'Nobody will check', price: 40 },
  { id: 'lobster', name: 'Lobster on your head', sub: 'Steamed or alive, no one can tell', price: 180 },
  { id: 'traffic', name: 'Traffic cone', sub: "Kevin's look. He wants credit", price: 60 },
  { id: 'donut', name: 'Donut hat', sub: 'Win it, do not buy it', price: 0, prize: 'Eat the mystery donut' },
  { id: 'shark', name: 'Shark hat', sub: 'It bites back', price: 0, prize: "Meet Lou's shark" },
  { id: 'goggles', name: 'Lab goggles', sub: 'Slightly melted', price: 0, prize: "Survive Prof's coil" },
  { id: 'crown', name: 'Crown', sub: 'King of the Sticky Floor', price: 0, prize: 'Win a dance-off' },
];

export function createCloset(G, P) {
  const c = G.keep('closet', { own: ['mack'], hats: [''], on: 'mack', hat: null, hair: 0 });
  const outfit = () => OUTFITS.find(o => o.id === c.on) || OUTFITS[0];
  function look() { const o = outfit(), hat = c.hat === null ? o.hat : c.hat; return { fig: o.fig, top: o.top || 0, low: o.low || 0, hair: c.hair || 0, hat: hat || '', belt: o.belt, wear: c.hat === null ? o.wear : undefined }; }
  function show() { const l = look(), plain = l.fig === 'm1' && !l.top && !l.low && !l.hair && !l.hat; G.host.walker.dress(plain ? null : l); G.dirty(); G.emit('look', { outfit: c.on, hat: l.hat }); }
  function win(id, say = true) { if (c.hats.includes(id)) return false; c.hats.push(id); G.dirty(); const h = HATS.find(q => q.id === id); if (say) { P.sound('pass'); G.mods.ui?.toast?.(`New hat: ${h?.name}. It is at Nana's.`, { icon: 'star', tone: 'good', ms: 4200 }); } return true; }
  const keep = id => { if (OUTFITS.some(o => o.id === id) && !c.own.includes(id)) { c.own.push(id); G.dirty(); } };
  G.on('unlock', e => keep(e.id));
  let back = null;
  function admire(s = 5) { const w = G.host.walker; if (back === null) back = w.third; w.set(true); admire.t = s; }
  const put = o => { c.on = o.id; c.hat = null; if (!c.own.includes(o.id)) c.own.push(o.id); show(); admire(); };
  const cap = h => { c.hat = h.id; if (!c.hats.includes(h.id)) c.hats.push(h.id); show(); admire(); };

  async function shop(who) {
    for (;;) {
      const i = await P.ui()?.ask?.('Threads: outfits', OUTFITS.filter(o => o.price).map(o => ({ label: o.name, sub: c.on === o.id ? 'Wearing it. Bold.' : o.sub, price: c.own.includes(o.id) ? 'Yours' : o.price, icon: 'star' })), { who, sub: 'New clothes, same person. The cops lose track, though.', close: 'Just looking' }) ?? -1;
      if (i < 0) return; const o = OUTFITS.filter(q => q.price)[i];
      if (!c.own.includes(o.id) && !G.spend(o.price, o.name)) continue;
      const fresh = !c.own.includes(o.id); put(o); P.sound('buy'); if (fresh) G.emit('bought', { id: o.id, kind: 'outfit', place: P.now?.id }); return o;
    }
  }
  async function hats(who) {
    const list = HATS.filter(h => h.id);
    const i = await P.ui()?.ask?.('The hat wall', list.map(h => ({ label: h.name, sub: h.prize && !c.hats.includes(h.id) ? h.prize : h.sub, price: c.hats.includes(h.id) ? 'Yours' : h.prize ? 'Prize' : h.price, disabled: !!h.prize && !c.hats.includes(h.id) })), { who, close: 'Keep my hair out' }) ?? -1;
    if (i < 0) return; const h = list[i]; if (!c.hats.includes(h.id)) { if (!G.spend(h.price, h.name)) return; G.emit('bought', { id: h.id, kind: 'hat', place: P.now?.id }); } cap(h); P.sound('buy'); return h;
  }
  async function wardrobe() {
    for (;;) {
      const outs = OUTFITS.filter(o => c.own.includes(o.id)), hs = HATS.filter(h => c.hats.includes(h.id)), i = await P.ui()?.ask?.('Your closet', [...outs.map(o => ({ label: o.name, sub: c.on === o.id ? 'On you now' : o.sub, icon: 'star' })), ...hs.map(h => ({ label: h.name, sub: h.sub, price: 'Hat' }))], { who: 'dot', sub: 'Nana ironed everything. Even the hats.', close: 'Done' }) ?? -1;
      if (i < 0) return; i < outs.length ? put(outs[i]) : cap(hs[i - outs.length]); P.sound('whoosh', { vol: .5 });
    }
  }
  return { data: c, show, look, win, shop, hats, wardrobe, put, cap, admire, dye(v) { c.hair = v; show(); admire(); }, load() { if (c.on !== 'mack' || c.hat || c.hair) show(); }, update(dt) { if (back === null || (admire.t -= dt) > 0) return; const b = back; back = null; if (!b) G.host.walker.set(false); } };
}

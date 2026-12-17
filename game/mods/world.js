// mod: world. The well fills your can, the cart pays better on market days, and the dev button goes both ways.
DEMESNE_MODS.push(function worldMod() {
  const maxW = () => [0, 8, 12, 16][Math.min(3, S.can || 1)];
  if (S.canW === undefined) S.canW = maxW();
  const H = HOUSE, WELL = { x: H.x + 5.6, z: H.z + 1.2 }, CART = { x: H.x - 5.2, z: H.z + 4.4 };
  const near = (p, x, z, r) => (p.x - x) ** 2 + (p.z - z) ** 2 < r * r;
  const market = () => S.day % 7 === 0;
  function fillCan(src) { if (S.canW >= maxW()) { toast('Your can is already full'); return } S.canW = maxW(); SND('water', player.position, 1); toast('You fill the can from the ' + src + '. (' + S.canW + '/' + S.canW + ')'); popText({ x: player.position.x, y: 1.6, z: player.position.z }, 'Can full', '#BFE6F2', true) }
  EXTRA_T.push((R_, d2) => {
    if (d2(WELL) < 3.2) R_({ kind: 'occ', occ: 'well', at: WELL, label: S.canW < maxW() ? `Fill your can at the well (${S.canW}/${maxW()})` : 'Drink from the well (a little energy, once a day)', tool: 4 });
    const bk = typeof bankSpot === 'function' ? bankSpot(player.position) : null;
    if (bk && S.tool === 3 && S.canW < maxW()) R_({ kind: 'occ', occ: 'river', at: bk, label: `Fill your can from the river (${S.canW}/${maxW()})`, tool: 3 });
    if (d2(CART) < 3.6) {
      const v = bagValue();
      if (market()) R_({ kind: 'occ', occ: 'cart', at: CART, label: v ? `Sell to the carter for ${Math.round(v * 1.2)} pennies (+20% today)` : 'The carter pays 20% more than the crate today. Your bag is empty', tool: 4, none: !v });
      else R_({ label: `The carter's cart. He pays 20% over the crate, but only on market days (day ${Math.ceil(S.day / 7) * 7})`, none: true });
    }
  });
  const _act = act;
  act = function (quiet) {
    if (!S.act && !fading && !S.dlg && !S.boardOpen) {
      const T = targetInfo();
      if (T && T.kind === 'occ' && (T.occ === 'well' || T.occ === 'river' || T.occ === 'cart')) {
        if (T.occ === 'river') fillCan('river');
        else if (T.occ === 'well') {
          if (S.canW < maxW()) fillCan('well');
          else if (S.wellDay !== S.day) { S.wellDay = S.day; S.energy = Math.min(100, S.energy + 6); toast('Cold, clean water. +6 energy'); SND('water', player.position, 1) }
          else toast('You have had enough water for today');
        } else {
          const v = bagValue(); if (!v) return;
          const pay = Math.round(v * 1.2);
          for (const k in ITEMS) if (!isKept(k)) S[k] = 0; S.finds = {}; S.coins += pay; SND('coin'); flyCoins(player.position, pay);
          popText(player.position, `+${pay} pennies`, '#F3B85A', true); ev('sell', pay); hud(); toast('The carter nods and counts it out. +20% for coming on market day');
        }
        return;
      }
      // an empty can does nothing: it has to be filled first
      if (T && T.kind === 'tile' && S.tool === 3 && T.t && T.t.crop >= 0 && !T.t.wet && S.canW <= 0) { SND('deny'); toast('Your can is empty. Fill it at the well, or at the river with the can in hand.'); return }
    }
    return _act(quiet);
  };
  const _fa = finishAct;
  finishAct = function (A) {
    const before = tiles.filter(t => t.wet).length;
    const r = _fa(A);
    if (A && A.T && A.T.kind === 'tile' && S.tool === 3 && tiles.filter(t => t.wet).length > before) {
      S.canW = Math.max(0, S.canW - 1);
      if (S.canW === 2 || S.canW === 0) toast(S.canW ? 'The can is nearly empty' : 'The can is empty. Fill it at the well or the river.');
    }
    return r;
  };
  // rain and the night both fill the can
  const _ov = overnight; overnight = function (f) { const r = _ov(f); S.canW = maxW(); return r };
  setInterval(() => { if (running && S.weather === 'rain' && S.canW < maxW() && S.tool === 3) { S.canW = Math.min(maxW(), S.canW + 1) } }, 4000);
  window.__can = () => [S.canW, maxW()];
});

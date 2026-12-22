// mod: guide. Says out loud what the game expects: the lord's charter and its dates, hunger, selling and buying,
// and where copper comes from. Loaded last, so its wrappers and journal section sit on top of the others.
DEMESNE_MODS.push(function guideMod() {
  const css = document.createElement('style');
  css.textContent = `#dline,#hungry{font:600 12px/1.3 system-ui,sans-serif;cursor:pointer;pointer-events:auto}
#dline{display:none;margin-top:6px;max-width:260px;box-sizing:border-box;color:#FFF3DC;background:rgba(20,12,9,.82);border:1px solid rgba(255,214,150,.4);border-radius:8px;padding:5px 10px}
#hungry{display:none;border-radius:6px;padding:1px 6px;background:#B4532F;color:#FFF3DC}
.chg{margin:6px 0 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#C9B58F}
.chl2{font-size:13px;padding:3px 0;display:flex;gap:7px}.chl2 small{opacity:.75}.chl2.ok{opacity:.55}.chl2.no{color:#E59A8A}`;
  document.head.appendChild(css);

  // ---------- the charter: in the journal, on the side, and announced by the reeve ----------
  const left = () => CHARTER.filter(g => !S.charter[g.id] && S.day <= g.by);
  const next = () => left().filter(g => g.by < END_DAY).sort((a, b) => a.by - b.by)[0];
  const progTxt = g => g.prog ? g.prog() : '';
  const extra = { tithe: () => `${chCost(TITHE)}, paid at the order board`, fair: () => `${chCost(BASKET)}, entered at the order board in spring`, wood: () => 'at the woodpile' };

  const _rj = renderJournal;
  renderJournal = function () {
    _rj();
    const b = $('jrBody'); if (!b) return;
    const done = CHARTER.filter(g => S.charter[g.id]).length;
    let h = `<h3>The lord’s charter (${done} of ${CHARTER.length})</h3><p style="font-size:13px">The steward reads it out at the Spring Fair on day ${END_DAY}. The more that is done, the better your title.</p>`;
    let s = -1;
    for (const g of CHARTER) {
      if (g.s !== s) { s = g.s; h += `<div class="chg">${SN[s]}</div>` }
      const ok = S.charter[g.id], miss = !ok && S.day > g.by;
      const when = ok ? `done, day ${ok}` : miss ? `missed, was due day ${g.by}` : `by day ${g.by}${progTxt(g) ? ' · ' + progTxt(g) : ''}${extra[g.id] ? ' · ' + extra[g.id]() : ''}`;
      h += `<div class="chl2${ok ? ' ok' : miss ? ' no' : ''}"><span>${ok ? '✓' : miss ? '–' : '○'}</span><span>${g.t} <small>(${when})</small></span></div>`;
    }
    b.insertAdjacentHTML('afterbegin', h);
  };

  const dl = document.createElement('div'); dl.id = 'dline';
  const cal = $('cal'); if (cal) cal.after(dl);
  dl.onclick = () => openDlg('journal');
  function paintDeadline() {
    const show = running && !S.day0 && S.day >= 2 && S.day <= END_DAY;
    dl.style.display = show ? 'block' : 'none'; if (!show) return;
    const g = next();
    const t = g ? `Charter: ${g.t.toLowerCase().replace('before winter', '').trim()}, by day ${g.by}${progTxt(g) ? ' (' + progTxt(g) + ')' : ''}`
      : `Charter: judged at the Spring Fair, day ${END_DAY} (${CHARTER.filter(x => S.charter[x.id]).length}/${CHARTER.length})`;
    if (dl.textContent !== t) dl.textContent = t;
  }

  let calm = 0;
  function reeve(dt) {
    if (S.reeveTold || S.day0 || S.day < 2 || S.day > END_DAY || !running || CINE.on || S.dlg || S.boardOpen || fading) { calm = 0; return }
    if ((calm += dt) < 5) return; // let the morning message be read first
    S.reeveTold = S.day;
    const g = next() || left()[0];
    banner('Word from the reeve', 'The lord has set you a charter. It is in your journal', '#F2C25A'); SND('find');
    toast(`Open your journal (${PAD.con ? 'Triangle' : matchMedia('(pointer:coarse)').matches ? 'the book button' : keyName(BIND.journal).toUpperCase()}) to read the charter.${g ? ` First due: ${g.t.toLowerCase()}, by day ${g.by}.` : ''}`, 8);
    S.jNew = true; $('bJour').classList.add('new');
  }

  // ---------- hunger ----------
  const hg = document.createElement('span'); hg.id = 'hungry'; hg.textContent = 'Hungry'; hg.setAttribute('role', 'button');
  const en = $('en'); if (en) en.appendChild(hg);
  const hungerTxt = () => `Hungry: your energy stops at ${window.__cap()} and work is ${Math.round((window.__slow() - 1) * 100)}% slower. Eat something every day to get stronger${PAD.con ? ' (R3)' : matchMedia('(pointer:coarse)').matches ? '' : ' (F)'}.`;
  hg.onclick = () => toast(hungerTxt(), 6);
  const hungry = () => !S.day0 && S.day >= 1 && !!window.__nourish && window.__nourish() < 80;
  function paintHunger() {
    const show = running && hungry();
    hg.style.display = show ? 'inline-block' : 'none'; if (show) { const t = hungerTxt(); if (hg.title !== t) hg.title = t }
  }

  setInterval(() => { paintDeadline(); paintHunger() }, 500);
  const _fh = window.__fh;
  window.__fh = function (dt, time) { if (_fh) _fh(dt, time); reeve(dt) };

  // ---------- day 1: selling at the crate, buying at the seed stall ----------
  const _ev = ev;
  ev = function (k, n) { if (k === 'sell') S.sold = (S.sold || 0) + 1; return _ev.apply(this, arguments) };
  const seedSum = () => Object.values(S.seeds).reduce((a, b) => a + (b || 0), 0);
  let before = 0;
  $('shop').addEventListener('click', () => { before = seedSum() }, true);
  $('shop').addEventListener('click', () => { if (seedSum() > before) S.bought = (S.bought || 0) + 1 });
  const crate = () => ({ x: BIN.x, y: hgt(BIN.x, BIN.z) + 2.4, z: BIN.z });
  const stall = () => { const m = window.__stall; return { x: m.x, y: hgt(m.x, m.z) + 3, z: m.z } };
  // neither lesson can get stuck: an empty bag is given something to sell, an empty purse the price of a packet
  const stock = () => { if (!bagValue()) { S.turnips = (S.turnips || 0) + 3; toast('You find three turnips of Gran’s still sound in the shed. They are in your bag.', 5) } };
  const steps = [
    { t: 'Sell at the crate', at: crate,
      h: () => { stock(); return `Walk to the shipping crate, press ${useName()} and sell something. You choose what goes.${PAD.con ? ' Circle closes it.' : ''}` },
      start() { TUT.sold0 = S.sold || 0; stock() }, done: () => (S.sold || 0) > TUT.sold0 },
    { t: 'Buy some seeds', at: stall,
      h: () => { if (S.coins < 20) S.coins = 20; return `Now walk to the seed stall, press ${useName()} and buy a packet of seeds.${PAD.con ? ' Circle closes it.' : ''}` },
      start() { TUT.bought0 = S.bought || 0 }, done: () => (S.bought || 0) > TUT.bought0 }
  ];
  const insert = list => { if (!list) return; const k = list.findIndex(s => s.t === 'Read the order board'); list.splice(k < 0 ? list.length : k, 0, ...steps) };
  insert(TSTEPS);
  if (window.__day0 && window.__day0.day1Steps !== TSTEPS) insert(window.__day0.day1Steps);

  // ---------- copper for the mill gears ----------
  // Copper rocks need the copper pickaxe, which is meant to be dear. So while the gears are still to be fitted
  // a tinker leaves a few lumps at the seed stall every day, at well over what they sell for.
  const CU = { n: 4, c: 150 };
  const _rs = renderShop;
  renderShop = function () {
    _rs();
    if (!(S.mill >= 1 && S.mill < 3)) return;
    const sold = S.tinker === S.day;
    $('shBody').insertAdjacentHTML('afterbegin', `<p class="shh">For the mill gears</p><div class="ord"><div><b>Tinker’s copper ore × ${CU.n}</b><span>${CU.c} pennies</span><small>${sold ? 'Sold out for today. More tomorrow' : 'Every day until the gears are fitted'} · you have ${S.copper}</small></div><button data-cu="1" ${sold || S.coins < CU.c ? 'disabled' : ''}>${sold ? 'Sold' : 'Buy'}</button></div>`);
  };
  $('shBody').addEventListener('click', e => {
    const b = e.target.closest('button[data-cu]'); if (!b || b.disabled || S.tinker === S.day || S.coins < CU.c) return;
    S.coins -= CU.c; S.copper += CU.n; S.tinker = S.day; S.keep.copper = true; // or the next visit would sell it straight back
    SND('buy'); toast(`Bought ${CU.n} copper ore. It is kept back from the crate`, 4); hud(); renderShop();
  });

  // ---------- one-off tips, on the same card as the other tips ----------
  const eatKey = () => PAD.con ? 'Press R3 to eat, or L2 for your bag.' : matchMedia('(pointer:coarse)').matches ? 'Open your bag to eat.' : 'Press F to eat, or B for your bag.';
  if (window.__biotut) window.__biotut.TIPS.unshift(
    { id: 'hunger', early: 1, t: 'Hungry', h: () => `While the orange Hungry mark shows, your energy stops early and work is slow. A meal helps most, berries or nuts a little. ${eatKey()}`, when: hungry },
    { id: 'charter', early: 1, t: 'The lord’s charter', h: () => `Your tasks and their dates are at the top of the journal (${PAD.con ? 'Triangle' : keyName(BIND.journal).toUpperCase()}). The next date is shown under the calendar.`, when: () => !!S.reeveTold },
    { id: 'copper', early: 1, t: 'Copper for the gears', h: () => `A tinker sells a few lumps at the seed stall every day (${useName()} at the stall). Goblins in the old mine carry some too, if you have the sword.`, when: () => S.mill === 2 && S.copper < 12 }
  );
  window.__guide = { steps, paintDeadline, paintHunger };
});

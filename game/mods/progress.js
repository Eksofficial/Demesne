// Long-term goals ("gates"), a Goals section in the journal, a goal pill, hint system and safer saves.
DEMESNE_MODS.push(function progress() {
  const O = () => (S.occ = S.occ || { herbs: {}, pot: {}, known: {}, spots: [], lore: 0 });
  const fr = () => Math.max(0, ...Object.values(S.fr || {}).map(v => typeof v === 'number' ? v : (v && v.f) || 0));
  const lv = k => (S.skill && S.skill[k] && S.skill[k].lv) || 0;
  const seen = () => Object.keys(S.seen || {}).length;
  const met = () => Object.keys(S.met || {}).length;
  const pgs = () => Object.keys((S.story && S.story.pages) || {}).length;
  const P = (c, m) => [Math.min(c, m), m];

  // chain, id, title, hint, progress() -> [cur,max], reward() , rewardText
  const GATES = [
    ['The Mill', 'm1', 'Meet Bram at the old mill', 'Follow the river north of the cottage.', () => P(S.met && S.met.bram ? 1 : 0, 1), () => { S.coins += 40 }, '40 pennies'],
    ['The Mill', 'm2', 'Set the new waterwheel', 'Bring logs and stone to the mill.', () => P(S.mill || 0, 2), () => { S.coins += 80 }, '80 pennies'],
    ['The Mill', 'm3', 'Fit the gears', 'Copper, stone and pennies. The seed stall’s tinker sells copper.', () => P(S.mill || 0, 3), () => { S.coins += 120 }, '120 pennies'],
    ['The Mill', 'm4', 'Roof the mill', 'The last coin sink. Bram will be glad.', () => P(S.mill || 0, 4), () => { S.coins += 250; S.standing = (S.standing || 0) + 1 }, '250 pennies and standing'],
    ['The Obligation', 't1', 'Fill five orders for the village', 'The order board by the cottage.', () => P(S.filled || 0, 5), () => { S.coins += 60 }, '60 pennies'],
    ['The Obligation', 't2', 'Pay the lord’s tithe', 'It is due by day 28. See the board.', () => P(S.tithe ? 1 : 0, 1), () => { S.standing = (S.standing || 0) + 1 }, 'the reeve opens the gold seam'],
    ['Hands', 'h1', 'Reach woodcutting level 3', 'Chop trees. Hardy and ancient ones are worth more.', () => P(lv('wood'), 3), () => { S.logs += 10 }, '10 logs'],
    ['Hands', 'h2', 'Reach mining level 3', 'Stone and copper in the mine and quarry.', () => P(lv('mine'), 3), () => { S.stone = (S.stone || 0) + 8 }, '8 stone'],
    ['Hands', 'h3', 'Reach farming level 4', 'Plant, water, harvest.', () => P(lv('farm'), 4), () => { S.coins += 150 }, '150 pennies'],
    ['Gran’s Craft', 'c1', 'Find a second page of Gran’s notes', 'The old places of the valley hold them.', () => P(Math.max(0, pgs() - 1), 1), () => { O().lore = (O().lore || 0) + 1 }, 'lore'],
    ['Gran’s Craft', 'c2', 'Look with Second Sight', 'Open your Second Sight once the book is yours.', () => P(O().sightSeen ? 1 : 0, 1), () => { O().lore = (O().lore || 0) + 1 }, 'lore'],
    ['Gran’s Craft', 'c3', 'Find all four of Gran’s pages', 'The story leaves pages as it goes.', () => P(pgs(), 4), () => { O().lore = (O().lore || 0) + 2; S.coins += 100 }, 'lore and 100 pennies'],
    ['The Village', 'v1', 'Get to know four villagers', 'Talk to everyone, every day.', () => P(met(), 4), () => { S.coins += 60 }, '60 pennies'],
    ['The Village', 'v2', 'Fill the journal: 25 entries', 'Crops, forage, fish, finds.', () => P(seen(), 25), () => { S.coins += 120 }, '120 pennies']
  ];
  const G = () => (S.gates = S.gates || {});
  const state = () => (S.gstate = S.gstate || {});
  const gate = {};  // world flags
  window.__gates = { GATES, done: id => !!G()[id], flag: k => !!state()[k] };
  const flag = k => { state()[k] = 1 };
  // the gold seam is sealed until the tithe is paid AND mining level 3 is reached
  const goldOpen = () => !!state().gold && G().h2;

  function check() {
    if (!running || S.dlg || TUT.on || CINE.on) return;
    for (const g of GATES) {
      if (G()[g[1]]) continue;
      const p = g[4](); if (p[0] < p[1]) continue;
      G()[g[1]] = S.day;
      try { if (g[1] === 't2') flag('gold'); g[5](); } catch (e) { console.log('gate reward', e); }
      banner('Goal done: ' + g[2], 'Reward: ' + g[6], '#9FD0E8'); SND && SND('level'); S.jNew = true; try { $('bJour').classList.add('new') } catch (e) { }
      if (g[1] === 'h2' || g[1] === 't2') setTimeout(() => { if (goldOpen()) banner('The gold seam is open', 'Gold ore in the quarry can be worked now', '#F2B84A') }, 3200);
      hud(); pill(); break;
    }
  }
  setInterval(check, 1200);

  // gold ore is locked until the gate opens
  const _hr = hitRock;
  hitRock = function (r, Pp) {
    if (r && r.alive && r.kind === 'gold' && !goldOpen()) {
      SND && SND('deny'); const now = performance.now(); if (!hitRock._t || now - hitRock._t > 2500) { hitRock._t = now; toast('The gold seam is the manor’s. Pay the tithe and learn the trade first (see Goals in the journal).', 4) } return;
    }
    return _hr(r, Pp);
  };

  // goal pill under the HUD
  const css = document.createElement('style');
  css.textContent = `#goalPill{max-width:260px;background:rgba(40,26,20,.82);border:1px solid rgba(255,225,170,.25);border-radius:8px;padding:6px 10px;font:600 12px system-ui;color:#F3E2C0;cursor:pointer;pointer-events:auto}
#goalPill small{display:block;font-weight:400;color:#C9B58F;margin-top:1px}#goalPill i{display:block;height:3px;background:rgba(255,255,255,.12);border-radius:2px;margin-top:4px}#goalPill i b{display:block;height:100%;background:#9FD0E8;border-radius:2px}
.gchain{margin:8px 0 2px;color:#C9B58F;font-size:12px;letter-spacing:.06em;text-transform:uppercase}.gl{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:13px}.gl .ck{width:16px;height:16px;border-radius:50%;border:2px solid #8a7a5a;flex:none;margin-top:1px}.gl.done .ck{background:#8FD18A;border-color:#8FD18A}.gl.done{opacity:.55}.gl.next{background:rgba(159,208,232,.08)}.gl small{display:block;color:#C9B58F}.gl .bar{height:3px;background:rgba(255,255,255,.1);border-radius:2px;margin-top:3px;width:160px}.gl .bar b{display:block;height:100%;background:#9FD0E8}
#recap{position:fixed;left:50%;bottom:20%;transform:translateX(-50%);z-index:9;background:rgba(40,26,20,.9);border:1px solid rgba(255,225,170,.3);border-radius:10px;padding:10px 16px;color:#F3E2C0;font:14px system-ui;text-align:center;transition:opacity 1.2s;pointer-events:none;max-width:80vw}`;
  document.head.appendChild(css);
  const pillEl = document.createElement('div'); pillEl.id = 'goalPill'; ($('side') || document.body).appendChild(pillEl);
  pillEl.onclick = () => openDlg('journal');
  const active = () => GATES.filter(g => !G()[g[1]]);
  function pill() {
    const a = active()[0]; if (!a || !running || TUT.on) { pillEl.style.display = 'none'; return }
    // prefer a goal that is already started
    const best = active().map(g => [g, g[4]()]).sort((x, y) => (y[1][0] / y[1][1]) - (x[1][0] / x[1][1]))[0];
    const g = best[0], p = best[1];
    pillEl.style.display = 'block';
    pillEl.innerHTML = `Goal: ${g[2]}<small>${g[3]}</small><i><b style="width:${p[0] / p[1] * 100}%"></b></i>`;
  }
  setInterval(pill, 1500);

  // Goals in the journal
  const _rj = renderJournal;
  renderJournal = function () {
    _rj();
    const b = $('jrBody'); if (!b) return;
    let h = '<h3>Goals</h3>', chain = '', firstOpen = {};
    for (const g of GATES) {
      if (g[0] !== chain) { chain = g[0]; h += `<div class="gchain">${chain}</div>` }
      const dn = !!G()[g[1]], p = g[4](), nx = !dn && !firstOpen[chain]; if (nx) firstOpen[chain] = 1;
      h += `<div class="gl ${dn ? 'done' : nx ? 'next' : ''}"><span class="ck"></span><div><b>${g[2]}</b><small>${dn ? 'Done, day ' + G()[g[1]] : g[3] + ' · reward: ' + g[6]}</small>${!dn && nx ? `<div class="bar"><b style="width:${p[0] / p[1] * 100}%"></b></div>` : ''}</div></div>`;
    }
    b.insertAdjacentHTML('afterbegin', h);
  };

  // -------- contextual hints: shown once, the first time the situation arises
  const HINTS = [
    ['rain', () => S.weather === 'rain', 'Rain waters the crops for you. A good day for chores indoors.'],
    ['night', () => S.min >= 20 * 60 && S.min < 24 * 60, () => 'After dark the village sleeps. Gran’s world does not.' + (O().pages ? ' Press ' + btnName('V', 'Square') + ' for Second Sight.' : '')],
    ['tired', () => S.energy < 25, 'You are worn out. Eat something, or sleep in your own bed.'],
    ['market', () => S.day % 7 === 0 && S.min > 8 * 60, 'It is market day. Villagers pay a little more.'],
    ['journal', () => S.day >= 2, () => 'The journal (' + btnName('J', 'Triangle') + ') now has a Goals section. Pick one and work towards it.']
  ];
  setInterval(() => {
    if (!running || S.dlg || TUT.on || CINE.on) return;
    S.hintsSeen = S.hintsSeen || {};
    if (!S.day0) for (const h of HINTS) if (!S.hintsSeen[h[0]] && h[1]()) { S.hintsSeen[h[0]] = 1; toast(typeof h[2] === 'function' ? h[2]() : h[2], 5); break }
  }, 4000);

  // -------- recap when you come back to a saved game
  const _cg = continueGame;
  continueGame = function () {
    _cg();
    if (!running) return;
    setTimeout(() => {
      const a = active()[0], el = document.createElement('div'); el.id = 'recap';
      const last = ((S.story && S.story.diary) || []).slice(-1)[0];
      el.innerHTML = `Day ${S.day}.${a ? ' You were working on: <b>' + a[2] + '</b>.' : ''}${last ? '<br><small>' + String(last.text).slice(0, 110) + '</small>' : ''}`;
      document.body.appendChild(el); setTimeout(() => el.style.opacity = 0, 5000); setTimeout(() => el.remove(), 6500);
    }, 1800);
  };

  // -------- saves: backup, validation, migration, export / import
  const BAK = 'demesne_save_bak', BAK2 = 'demesne_save_bak2', SK = 'demesne_save_v1';
  const _sg = saveGame;
  saveGame = function (q) {
    let prev = null; try { prev = localStorage.getItem(SK) } catch (e) { }
    const r = _sg(q);
    // backups move at most once per in-game day, so they are a day old rather than seconds old
    if (r && prev) { try { const b1 = localStorage.getItem(BAK); if (!b1 || JSON.parse(prev).S.day !== S.day) { if (b1) localStorage.setItem(BAK2, b1); localStorage.setItem(BAK, prev) } } catch (e) { } }
    return r;
  };
  const ok = o => o && o.v === 1 && o.S && typeof o.S.day === 'number' && Array.isArray(o.tiles);
  const migrate = () => {
    S.gates = S.gates || {}; S.gstate = S.gstate || {}; S.hintsSeen = S.hintsSeen || {};
    S.inv = S.inv || { bag: [], chest: [], hot: [0, 1, 2, 3, 4, 5, 6] };
    S.seen = S.seen || {}; S.met = S.met || {}; S.fr = S.fr || {}; S.skill = S.skill || {};
    ['coins', 'logs', 'stone', 'energy'].forEach(k => { if (typeof S[k] !== 'number' || isNaN(S[k])) S[k] = k === 'energy' ? 100 : 0 });
    // old saves: mark already-met goals as done without paying out again
    for (const g of GATES) if (!G()[g[1]] && g[4]()[0] >= g[4]()[1] && S.day > 1 && !S.gmig) G()[g[1]] = S.day;
    S.gmig = 1; S.ver = 2;
  };
  const _lg = loadGame;
  loadGame = function () {
    let raw = null; try { raw = localStorage.getItem(SK) } catch (e) { }
    const tryLoad = () => { try { return _lg() } catch (e) { console.log('load failed', e); return false } };
    let good = false; try { good = ok(JSON.parse(raw)) } catch (e) { }
    let r = good ? tryLoad() : false;
    if (!r && raw !== null) {
      // keep the unreadable save for rescue before anything writes over it
      try { localStorage.setItem('demesne_save_corrupt', raw) } catch (e) { }
      for (const k of [BAK, BAK2]) {
        let b = null; try { b = localStorage.getItem(k); if (!ok(JSON.parse(b))) continue } catch (e) { continue }
        try { localStorage.setItem(SK, b) } catch (e) { continue }
        r = tryLoad(); if (r) { setTimeout(() => toast('Your last save was damaged. Restored an earlier one.', 6), 1500); break }
      }
      if (!r) try { localStorage.setItem(SK, raw) } catch (e) { }
    }
    if (r) { try { migrate() } catch (e) { console.log('migrate', e) } }
    return r;
  };
  // export / import (Settings)
  const st = $('settings');
  if (st) {
    const wrap = document.createElement('div');
    wrap.innerHTML = '<h3>Save file</h3><button id="svExp">Export save</button> <button id="svImp">Import save</button><input id="svFile" type="file" accept=".json,application/json" hidden>';
    const cl = $('setClose'); st.insertBefore(wrap, cl);
    $('svExp').onclick = () => {
      saveGame(true); let raw = ''; try { raw = localStorage.getItem(SK) || '' } catch (e) { }
      if (!raw) { toast('Nothing to export yet.'); return }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' })); a.download = 'demesne-day' + S.day + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    // a file picker only opens for a real click or key press, which a controller button is not
    const pick = b => { if (navigator.userActivation && !navigator.userActivation.isActive) { b.textContent = 'Click this with the mouse'; return } $('svFile').click() };
    $('svImp').onclick = () => pick($('svImp'));
    // the title screen offers it too: after the browser's data is cleared, that is where she lands
    const tl = document.createElement('button'); tl.className = 'go2'; tl.id = 'goLoad'; tl.textContent = 'Load a saved file'; $('goNew').after(tl); tl.onclick = () => pick(tl);
    $('svFile').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => { let o = null; try { o = JSON.parse(t) } catch (x) { } if (!ok(o)) { toast('That file is not a Demesne save.', 4); return }
        window.__noSave = true;
        // the farm being replaced is set aside, and its daily backups must not be "restored" over the loaded one
        try { const old = localStorage.getItem(SK); if (old) localStorage.setItem('demesne_save_before_load', old); localStorage.removeItem(BAK); localStorage.removeItem(BAK2) } catch (x) { }
        try { localStorage.setItem(SK, t) } catch (x) { window.__noSave = false; toast('Could not store it.'); return } toast('Save imported. Reloading…', 2); setTimeout(() => location.reload(), 900) });
    };
  }
  window.__progress = { check, pill, migrate };
});
